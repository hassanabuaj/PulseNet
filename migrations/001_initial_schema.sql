CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    username VARCHAR(30) NOT NULL UNIQUE,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    avatar_url TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    author_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    content TEXT NOT NULL
        CHECK (char_length(content) <= 2000),

    image_url TEXT,

    likes_count INTEGER NOT NULL DEFAULT 0
        CHECK (likes_count >= 0),

    comments_count INTEGER NOT NULL DEFAULT 0
        CHECK (comments_count >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    post_id UUID NOT NULL
        REFERENCES posts(id) ON DELETE CASCADE,

    author_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    parent_comment_id UUID,

    content TEXT NOT NULL
        CHECK (char_length(content) BETWEEN 1 AND 500),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (id, post_id),

    FOREIGN KEY (parent_comment_id, post_id)
        REFERENCES comments(id, post_id)
        ON DELETE CASCADE
);


CREATE TABLE post_likes (
    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    post_id UUID NOT NULL
        REFERENCES posts(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, post_id)
);


CREATE INDEX idx_posts_feed
    ON posts(created_at DESC, id DESC);

CREATE INDEX idx_posts_author
    ON posts(author_id);

CREATE INDEX idx_comments_post
    ON comments(post_id, created_at);

CREATE INDEX idx_comments_parent
    ON comments(parent_comment_id);

CREATE INDEX idx_likes_post
    ON post_likes(post_id);