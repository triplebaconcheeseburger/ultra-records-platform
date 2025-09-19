-- Supabase Database Schema for Ultra Records Platform
-- Run these migrations in order

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create custom types
CREATE TYPE user_role AS ENUM ('public', 'user', 'curator', 'admin');
CREATE TYPE dsp_provider AS ENUM ('spotify', 'apple', 'youtube', 'soundcloud');
CREATE TYPE content_status AS ENUM ('draft', 'pending', 'approved', 'published', 'archived');
CREATE TYPE product_type AS ENUM ('merch', 'vinyl', 'digital', 'ticket');
CREATE TYPE order_status AS ENUM ('created', 'paid', 'fulfilled', 'refunded');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    handle VARCHAR(50) UNIQUE,
    avatar_url TEXT,
    role user_role DEFAULT 'user',
    preferred_dsp dsp_provider,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User DSP links (encrypted tokens)
CREATE TABLE user_dsp_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    provider dsp_provider NOT NULL,
    provider_user_id VARCHAR(255) NOT NULL,
    access_token TEXT, -- Will be encrypted
    refresh_token TEXT, -- Will be encrypted
    scope TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, provider)
);

-- Shows (series/programs)
CREATE TABLE shows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    description_html TEXT,
    artwork_url TEXT,
    status content_status DEFAULT 'draft',
    created_by UUID REFERENCES users(id),
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Artists
CREATE TABLE artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    bio TEXT,
    bio_html TEXT,
    avatar_url TEXT,
    social_links JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Episodes
CREATE TABLE episodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    description_html TEXT,
    show_id UUID REFERENCES shows(id),
    artwork_url TEXT,
    duration_seconds INTEGER,
    status content_status DEFAULT 'draft',
    tags TEXT[] DEFAULT '{}',
    
    -- DSP mappings
    spotify_uri VARCHAR(255),
    apple_music_id VARCHAR(255),
    youtube_video_id VARCHAR(255),
    soundcloud_id VARCHAR(255),
    canonical_isrc VARCHAR(255),
    dsp_availability JSONB DEFAULT '{}',
    
    -- Metadata
    broadcast_date TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Episode artists (many-to-many)
CREATE TABLE episode_artists (
    episode_id UUID REFERENCES episodes(id) ON DELETE CASCADE,
    artist_id UUID REFERENCES artists(id) ON DELETE CASCADE,
    PRIMARY KEY (episode_id, artist_id)
);

-- Mixes (fan submissions)
CREATE TABLE mixes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    description_html TEXT,
    artwork_url TEXT,
    duration_seconds INTEGER,
    status content_status DEFAULT 'pending',
    tags TEXT[] DEFAULT '{}',
    
    -- DSP mappings (added by curators)
    spotify_uri VARCHAR(255),
    apple_music_id VARCHAR(255),
    youtube_video_id VARCHAR(255),
    soundcloud_id VARCHAR(255),
    canonical_isrc VARCHAR(255),
    dsp_availability JSONB DEFAULT '{}',
    
    -- Submission info
    submitted_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Live schedule
CREATE TABLE schedule (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    show_id UUID REFERENCES shows(id),
    
    -- Live streaming info
    twitch_channel VARCHAR(255), -- Ultra main channel or artist channel
    is_main_channel BOOLEAN DEFAULT true,
    
    -- DSP episode mapping (if live show has corresponding episode)
    episode_id UUID REFERENCES episodes(id),
    
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_recurring BOOLEAN DEFAULT false,
    recurrence_rule TEXT, -- RRULE format
    
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Editorial posts
CREATE TABLE editorial_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    excerpt TEXT,
    content TEXT,
    content_html TEXT,
    featured_image_url TEXT,
    status content_status DEFAULT 'draft',
    tags TEXT[] DEFAULT '{}',
    
    -- Rich media support
    media_gallery JSONB DEFAULT '[]',
    
    author_id UUID REFERENCES users(id),
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- DSP asset details (optional granular mapping)
CREATE TABLE dsp_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_type VARCHAR(50) NOT NULL, -- 'episode' or 'mix'
    content_id UUID NOT NULL,
    provider dsp_provider NOT NULL,
    provider_id VARCHAR(255) NOT NULL,
    url TEXT,
    is_primary BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Homepage sections for structured content management
CREATE TABLE homepage_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section_type VARCHAR(50) NOT NULL, -- 'hero', 'featured_episodes', 'latest_mixes', etc.
    title VARCHAR(255),
    subtitle TEXT,
    content_ids UUID[] DEFAULT '{}',
    display_order INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    settings JSONB DEFAULT '{}',
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Site settings
CREATE TABLE site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(255) UNIQUE NOT NULL,
    value JSONB,
    description TEXT,
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_episodes_published_at ON episodes(published_at DESC) WHERE status = 'published';
CREATE INDEX idx_episodes_show_id ON episodes(show_id);
CREATE INDEX idx_episodes_tags ON episodes USING GIN(tags);
CREATE INDEX idx_episodes_status ON episodes(status);

CREATE INDEX idx_mixes_status ON mixes(status);
CREATE INDEX idx_mixes_submitted_by ON mixes(submitted_by);
CREATE INDEX idx_mixes_published_at ON mixes(published_at DESC) WHERE status = 'approved';

CREATE INDEX idx_shows_slug ON shows(slug);
CREATE INDEX idx_artists_slug ON artists(slug);
CREATE INDEX idx_editorial_posts_published_at ON editorial_posts(published_at DESC) WHERE status = 'published';

CREATE INDEX idx_schedule_start_time ON schedule(start_time);
CREATE INDEX idx_schedule_end_time ON schedule(end_time);

-- Full-text search indexes
CREATE INDEX idx_episodes_fts ON episodes USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));
CREATE INDEX idx_shows_fts ON shows USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));
CREATE INDEX idx_artists_fts ON artists USING gin(to_tsvector('english', name || ' ' || COALESCE(bio, '')));
CREATE INDEX idx_mixes_fts ON mixes USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Trigram indexes for fuzzy search
CREATE INDEX idx_episodes_title_trgm ON episodes USING gin(title gin_trgm_ops);
CREATE INDEX idx_artists_name_trgm ON artists USING gin(name gin_trgm_ops);

-- Row Level Security (RLS) policies
ALTER TABLE episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE mixes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_dsp_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE editorial_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Public can view published content
CREATE POLICY "Public can view published episodes" ON episodes
    FOR SELECT USING (status = 'published');

CREATE POLICY "Public can view approved mixes" ON mixes
    FOR SELECT USING (status = 'approved');

CREATE POLICY "Public can view published editorial" ON editorial_posts
    FOR SELECT USING (status = 'published');

-- Users can view their own DSP links
CREATE POLICY "Users can view own DSP links" ON user_dsp_links
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own DSP links" ON user_dsp_links
    FOR ALL USING (auth.uid() = user_id);

-- Users can submit mixes
CREATE POLICY "Users can submit mixes" ON mixes
    FOR INSERT WITH CHECK (auth.uid() = submitted_by);

CREATE POLICY "Users can view own pending mixes" ON mixes
    FOR SELECT USING (submitted_by = auth.uid() OR status = 'approved');

-- Curators and admins can manage content
CREATE POLICY "Curators can manage episodes" ON episodes
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('curator', 'admin')
        )
    );

CREATE POLICY "Curators can manage mixes" ON mixes
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role IN ('curator', 'admin')
        )
    );

-- Admins can manage site settings
CREATE POLICY "Admins can manage site settings" ON site_settings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

CREATE POLICY "Admins can manage homepage sections" ON homepage_sections
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- Functions for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_dsp_links_updated_at BEFORE UPDATE ON user_dsp_links
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shows_updated_at BEFORE UPDATE ON shows
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_episodes_updated_at BEFORE UPDATE ON episodes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mixes_updated_at BEFORE UPDATE ON mixes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_artists_updated_at BEFORE UPDATE ON artists
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_schedule_updated_at BEFORE UPDATE ON schedule
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_editorial_posts_updated_at BEFORE UPDATE ON editorial_posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_homepage_sections_updated_at BEFORE UPDATE ON homepage_sections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();