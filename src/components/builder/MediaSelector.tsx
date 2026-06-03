"use client";

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  IconPhoto,
  IconVideo,
  IconUpload,
  IconLink,
  IconX,
  IconCheck,
  IconSearch,
  IconTrash,
  IconCloudUpload,
  IconPlayerPlay,
  IconGridDots,
  IconList,
} from '@tabler/icons-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface MediaItem {
  id: string;
  url: string;
  name: string;
  type: string;       // mime or "youtube" | "vimeo"
  thumbnailUrl?: string;
  size?: number;
  createdAt?: string;
  embedUrl?: string;
}

interface MediaSelectorProps {
  /** Currently selected URL */
  value: string;
  /** Called with the chosen URL (or embed URL for videos) */
  onChange: (url: string) => void;
  /** Restrict to "image" | "video" | "all" */
  accept?: 'image' | 'video' | 'all';
  /** Optional websiteId to scope library */
  websiteId?: string;
  /** Label shown above the selector */
  label?: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
function formatBytes(bytes?: number) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isVideoUrl(url: string) {
  return /\.(mp4|webm|ogg|mov)$/i.test(url) ||
    /youtube\.com|youtu\.be|vimeo\.com/i.test(url);
}

/* ================================================================== */
/*  MediaSelector                                                      */
/* ================================================================== */
export default function MediaSelector({
  value,
  onChange,
  accept = 'all',
  websiteId,
  label = 'Media',
}: MediaSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const hasValue = !!value;
  const isVideo = hasValue && isVideoUrl(value);

  return (
    <>
      <div className="ms-field">
        <label className="ms-label">{label}</label>

        {/* ---- Preview / Empty State ---- */}
        {hasValue ? (
          <div className="ms-preview">
            {isVideo ? (
              <div className="ms-preview-video">
                <IconPlayerPlay size={28} />
                <span className="ms-preview-url" title={value}>{value}</span>
              </div>
            ) : (
              <img src={value} alt="" className="ms-preview-img" />
            )}
            <div className="ms-preview-actions">
              <button
                type="button"
                className="ms-btn-icon ms-btn-change"
                title="Change media"
                onClick={() => setIsOpen(true)}
              >
                <IconPhoto size={14} />
              </button>
              <button
                type="button"
                className="ms-btn-icon ms-btn-remove"
                title="Remove"
                onClick={() => onChange('')}
              >
                <IconTrash size={14} />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="ms-trigger"
            onClick={() => setIsOpen(true)}
          >
            <IconCloudUpload size={22} strokeWidth={1.5} />
            <span>Choose Image or Video</span>
            <small>Upload, browse library, or paste a URL</small>
          </button>
        )}
      </div>

      {/* ---- Modal ---- */}
      {isOpen && (
        <MediaModal
          accept={accept}
          websiteId={websiteId}
          currentValue={value}
          onSelect={(url) => {
            onChange(url);
            setIsOpen(false);
          }}
          onClose={() => setIsOpen(false)}
        />
      )}

      <style jsx>{`
        .ms-field {
          margin-bottom: 20px;
        }
        .ms-label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 8px;
        }
        .ms-trigger {
          width: 100%;
          padding: 20px 16px;
          background: linear-gradient(135deg, #f0f5ff 0%, #f8fafc 100%);
          border: 2px dashed #c7d2fe;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          color: #4f46e5;
          transition: all 0.25s ease;
        }
        .ms-trigger:hover {
          border-color: #818cf8;
          background: linear-gradient(135deg, #eef2ff 0%, #f0f5ff 100%);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.08);
        }
        .ms-trigger span {
          font-size: 13px;
          font-weight: 600;
        }
        .ms-trigger small {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 400;
        }
        .ms-preview {
          position: relative;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          background: #f1f5f9;
        }
        .ms-preview-img {
          width: 100%;
          height: 160px;
          object-fit: cover;
          display: block;
        }
        .ms-preview-video {
          width: 100%;
          height: 100px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #64748b;
          background: linear-gradient(135deg, #1e293b, #334155);
          color: #94a3b8;
        }
        .ms-preview-url {
          font-size: 11px;
          max-width: 220px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .ms-preview-actions {
          position: absolute;
          top: 8px;
          right: 8px;
          display: flex;
          gap: 4px;
        }
        .ms-btn-icon {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        .ms-btn-change {
          background: rgba(255,255,255,0.92);
          color: #4f46e5;
          backdrop-filter: blur(8px);
        }
        .ms-btn-change:hover {
          background: #4f46e5;
          color: #fff;
        }
        .ms-btn-remove {
          background: rgba(255,255,255,0.92);
          color: #ef4444;
          backdrop-filter: blur(8px);
        }
        .ms-btn-remove:hover {
          background: #ef4444;
          color: #fff;
        }
      `}</style>
    </>
  );
}

/* ================================================================== */
/*  MediaModal                                                         */
/* ================================================================== */
type ModalTab = 'library' | 'upload' | 'url';

function MediaModal({
  accept,
  websiteId,
  currentValue,
  onSelect,
  onClose,
}: {
  accept: 'image' | 'video' | 'all';
  websiteId?: string;
  currentValue: string;
  onSelect: (url: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<ModalTab>('library');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [videoItems, setVideoItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedUrl, setSelectedUrl] = useState(currentValue);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch media library
  useEffect(() => {
    if (tab !== 'library') return;
    setLoading(true);
    const params = new URLSearchParams({ limit: '50' });
    if (websiteId) params.set('websiteId', websiteId);

    const fetches: Promise<void>[] = [];

    if (accept !== 'video') {
      fetches.push(
        fetch(`/api/admin/media?${params}`)
          .then(r => r.json())
          .then(res => {
            const items = (res?.data?.data ?? res?.data ?? []) as any[];
            setMediaItems(
              items.map((m: any) => ({
                id: m.id,
                url: m.url,
                name: m.name,
                type: m.type || m.mimeType || 'image',
                size: m.size,
                createdAt: m.createdAt,
              }))
            );
          })
          .catch(() => setMediaItems([]))
      );
    }

    if (accept !== 'image') {
      fetches.push(
        fetch(`/api/admin/videos?${params}`)
          .then(r => r.json())
          .then(res => {
            const items = (res?.data?.data ?? res?.data ?? []) as any[];
            setVideoItems(
              items.map((v: any) => ({
                id: v.id,
                url: v.embedUrl || v.url,
                name: v.title,
                type: v.type || 'video',
                thumbnailUrl: v.thumbnailUrl,
                size: v.size,
                createdAt: v.createdAt,
                embedUrl: v.embedUrl,
              }))
            );
          })
          .catch(() => setVideoItems([]))
      );
    }

    Promise.all(fetches).finally(() => setLoading(false));
  }, [tab, accept, websiteId]);

  // Combined items
  const allItems = [...mediaItems, ...videoItems].filter(item => {
    if (!searchQuery) return true;
    return item.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Upload handler
  const handleUpload = useCallback(
    async (files: FileList | null) => {
      if (!files?.length) return;
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      const isVid = files[0].type.startsWith('video/');

      if (isVid) {
        formData.append('file', files[0]);
        if (websiteId) formData.append('websiteId', websiteId);
        formData.append('title', files[0].name);
      } else {
        for (const f of Array.from(files)) {
          formData.append('files', f);
        }
        if (websiteId) formData.append('websiteId', websiteId);
      }

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(p => Math.min(p + 12, 90));
      }, 150);

      try {
        const endpoint = isVid ? '/api/admin/videos' : '/api/admin/media';
        const res = await fetch(endpoint, { method: 'POST', body: formData });
        const json = await res.json();
        clearInterval(progressInterval);
        setUploadProgress(100);

        if (res.ok) {
          const uploaded = json.data;
          if (Array.isArray(uploaded)) {
            // Image upload returns array
            const first = uploaded[0];
            if (first) onSelect(first.url);
          } else {
            // Video upload returns object
            onSelect(uploaded.embedUrl || uploaded.url);
          }
        }
      } catch (e) {
        clearInterval(progressInterval);
        console.error('Upload failed', e);
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    },
    [websiteId, onSelect]
  );

  // Drag & drop
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);
  const onDragLeave = useCallback(() => setDragOver(false), []);
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      handleUpload(e.dataTransfer.files);
    },
    [handleUpload]
  );

  return (
    <div className="mm-overlay" onClick={onClose}>
      <div className="mm-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="mm-header">
          <h2>Select Media</h2>
          <button className="mm-close" onClick={onClose}>
            <IconX size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="mm-tabs">
          <button
            className={`mm-tab ${tab === 'library' ? 'active' : ''}`}
            onClick={() => setTab('library')}
          >
            <IconPhoto size={16} />
            <span>Library</span>
          </button>
          <button
            className={`mm-tab ${tab === 'upload' ? 'active' : ''}`}
            onClick={() => setTab('upload')}
          >
            <IconUpload size={16} />
            <span>Upload</span>
          </button>
          <button
            className={`mm-tab ${tab === 'url' ? 'active' : ''}`}
            onClick={() => setTab('url')}
          >
            <IconLink size={16} />
            <span>URL</span>
          </button>
        </div>

        {/* Body */}
        <div className="mm-body">
          {/* ============== LIBRARY TAB ============== */}
          {tab === 'library' && (
            <div className="mm-library">
              <div className="mm-toolbar">
                <div className="mm-search">
                  <IconSearch size={15} />
                  <input
                    type="text"
                    placeholder="Search media…"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="mm-view-toggle">
                  <button
                    className={viewMode === 'grid' ? 'active' : ''}
                    onClick={() => setViewMode('grid')}
                  >
                    <IconGridDots size={16} />
                  </button>
                  <button
                    className={viewMode === 'list' ? 'active' : ''}
                    onClick={() => setViewMode('list')}
                  >
                    <IconList size={16} />
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="mm-loading">
                  <div className="mm-spinner" />
                  <span>Loading media library…</span>
                </div>
              ) : allItems.length === 0 ? (
                <div className="mm-empty">
                  <IconPhoto size={40} strokeWidth={1.2} />
                  <p>No media found</p>
                  <small>Upload files or paste a URL to get started</small>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="mm-grid">
                  {allItems.map(item => {
                    const isImg = item.type.startsWith('image') || !(item.type === 'youtube' || item.type === 'vimeo' || item.type === 'upload' || item.type.startsWith('video'));
                    const isSelected = selectedUrl === item.url;
                    return (
                      <button
                        key={item.id}
                        className={`mm-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedUrl(item.url)}
                        onDoubleClick={() => onSelect(item.url)}
                      >
                        {isImg ? (
                          <img src={item.url} alt={item.name} />
                        ) : (
                          <div className="mm-card-video">
                            {item.thumbnailUrl ? (
                              <img src={item.thumbnailUrl} alt={item.name} />
                            ) : (
                              <IconVideo size={28} />
                            )}
                            <div className="mm-card-play">
                              <IconPlayerPlay size={16} />
                            </div>
                          </div>
                        )}
                        <div className="mm-card-info">
                          <span className="mm-card-name" title={item.name}>{item.name}</span>
                          {item.size ? <span className="mm-card-size">{formatBytes(item.size)}</span> : null}
                        </div>
                        {isSelected && (
                          <div className="mm-card-check">
                            <IconCheck size={14} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mm-list">
                  {allItems.map(item => {
                    const isImg = item.type.startsWith('image') || !(item.type === 'youtube' || item.type === 'vimeo' || item.type === 'upload' || item.type.startsWith('video'));
                    const isSelected = selectedUrl === item.url;
                    return (
                      <button
                        key={item.id}
                        className={`mm-list-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedUrl(item.url)}
                        onDoubleClick={() => onSelect(item.url)}
                      >
                        <div className="mm-list-thumb">
                          {isImg ? (
                            <img src={item.url} alt={item.name} />
                          ) : (
                            <div className="mm-list-vid-thumb">
                              <IconVideo size={18} />
                            </div>
                          )}
                        </div>
                        <div className="mm-list-info">
                          <span className="mm-list-name">{item.name}</span>
                          <span className="mm-list-meta">
                            {item.type} {item.size ? `• ${formatBytes(item.size)}` : ''}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="mm-list-check">
                            <IconCheck size={14} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ============== UPLOAD TAB ============== */}
          {tab === 'upload' && (
            <div
              className={`mm-upload ${dragOver ? 'drag-over' : ''}`}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={
                  accept === 'image'
                    ? 'image/*'
                    : accept === 'video'
                    ? 'video/*,.mp4,.webm,.mov'
                    : 'image/*,video/*,.mp4,.webm,.mov'
                }
                multiple={accept !== 'video'}
                style={{ display: 'none' }}
                onChange={e => handleUpload(e.target.files)}
              />

              {uploading ? (
                <div className="mm-uploading">
                  <div className="mm-progress-ring">
                    <svg viewBox="0 0 60 60">
                      <circle cx="30" cy="30" r="26" className="mm-ring-bg" />
                      <circle
                        cx="30"
                        cy="30"
                        r="26"
                        className="mm-ring-fill"
                        strokeDasharray={`${2 * Math.PI * 26}`}
                        strokeDashoffset={`${2 * Math.PI * 26 * (1 - uploadProgress / 100)}`}
                      />
                    </svg>
                    <span className="mm-progress-text">{uploadProgress}%</span>
                  </div>
                  <p>Uploading…</p>
                </div>
              ) : (
                <div className="mm-drop-zone" onClick={() => fileInputRef.current?.click()}>
                  <div className="mm-drop-icon">
                    <IconCloudUpload size={40} strokeWidth={1.3} />
                  </div>
                  <h3>Drop files here or click to browse</h3>
                  <p>
                    {accept === 'image'
                      ? 'PNG, JPG, GIF, SVG, WebP – up to 10MB'
                      : accept === 'video'
                      ? 'MP4, WebM, MOV – up to 100MB'
                      : 'Images or Videos – up to 100MB'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ============== URL TAB ============== */}
          {tab === 'url' && (
            <div className="mm-url-tab">
              <div className="mm-url-input-group">
                <label>Paste image or video URL</label>
                <div className="mm-url-row">
                  <input
                    type="text"
                    placeholder="https://example.com/image.jpg"
                    value={urlInput}
                    onChange={e => setUrlInput(e.target.value)}
                  />
                </div>
              </div>
              {urlInput && (
                <div className="mm-url-preview">
                  {isVideoUrl(urlInput) ? (
                    <div className="mm-url-preview-video">
                      <IconPlayerPlay size={32} />
                      <span>Video URL detected</span>
                    </div>
                  ) : (
                    <img src={urlInput} alt="Preview" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  )}
                </div>
              )}
              <button
                className="mm-url-confirm"
                disabled={!urlInput.trim()}
                onClick={() => {
                  if (urlInput.trim()) onSelect(urlInput.trim());
                }}
              >
                <IconCheck size={16} />
                <span>Use This URL</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer – only for library tab */}
        {tab === 'library' && (
          <div className="mm-footer">
            <div className="mm-footer-info">
              {selectedUrl ? (
                <span className="mm-footer-selected" title={selectedUrl}>
                  Selected: {selectedUrl.split('/').pop()}
                </span>
              ) : (
                <span className="mm-footer-hint">Click to select, double-click to insert</span>
              )}
            </div>
            <div className="mm-footer-actions">
              <button className="mm-btn-cancel" onClick={onClose}>
                Cancel
              </button>
              <button
                className="mm-btn-insert"
                disabled={!selectedUrl}
                onClick={() => {
                  if (selectedUrl) onSelect(selectedUrl);
                }}
              >
                <IconCheck size={15} />
                Insert Media
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ---- Styles ---- */}
      <style jsx>{`
        /* Overlay */
        .mm-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(6px);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: mmFadeIn 0.2s ease;
        }
        @keyframes mmFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* Modal */
        .mm-modal {
          width: 780px;
          max-width: 95vw;
          max-height: 85vh;
          background: #fff;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(0, 0, 0, 0.04);
          animation: mmSlideUp 0.3s ease;
          overflow: hidden;
        }
        @keyframes mmSlideUp {
          from { transform: translateY(20px) scale(0.97); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }

        /* Header */
        .mm-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px 0;
        }
        .mm-header h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
        }
        .mm-close {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: none;
          background: #f1f5f9;
          color: #64748b;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .mm-close:hover {
          background: #e2e8f0;
          color: #0f172a;
        }

        /* Tabs */
        .mm-tabs {
          display: flex;
          gap: 4px;
          padding: 16px 24px 0;
        }
        .mm-tab {
          padding: 8px 16px;
          border: none;
          background: transparent;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }
        .mm-tab:hover {
          background: #f1f5f9;
          color: #334155;
        }
        .mm-tab.active {
          background: linear-gradient(135deg, #4f46e5, #6366f1);
          color: #fff;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);
        }

        /* Body */
        .mm-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px 24px 24px;
          min-height: 350px;
        }

        /* Library toolbar */
        .mm-toolbar {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
        }
        .mm-search {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          color: #94a3b8;
        }
        .mm-search input {
          border: none;
          background: transparent;
          outline: none;
          font-size: 13px;
          flex: 1;
          color: #1e293b;
        }
        .mm-view-toggle {
          display: flex;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
        }
        .mm-view-toggle button {
          width: 36px;
          height: 36px;
          border: none;
          background: #fff;
          color: #94a3b8;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mm-view-toggle button.active {
          background: #4f46e5;
          color: #fff;
        }

        /* Loading */
        .mm-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 60px 0;
          color: #94a3b8;
          font-size: 13px;
        }
        .mm-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid #e2e8f0;
          border-top-color: #4f46e5;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Empty */
        .mm-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 60px 0;
          color: #94a3b8;
        }
        .mm-empty p {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: #64748b;
        }
        .mm-empty small {
          font-size: 12px;
        }

        /* Grid view */
        .mm-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 10px;
        }
        .mm-card {
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
          background: #fff;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          text-align: left;
          padding: 0;
        }
        .mm-card:hover {
          border-color: #a5b4fc;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.08);
          transform: translateY(-1px);
        }
        .mm-card.selected {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.15);
        }
        .mm-card img {
          width: 100%;
          height: 100px;
          object-fit: cover;
          display: block;
        }
        .mm-card-video {
          width: 100%;
          height: 100px;
          background: linear-gradient(135deg, #1e293b, #334155);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          position: relative;
        }
        .mm-card-video img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .mm-card-play {
          position: absolute;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
        }
        .mm-card-info {
          padding: 8px 10px;
        }
        .mm-card-name {
          display: block;
          font-size: 11px;
          font-weight: 500;
          color: #334155;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mm-card-size {
          font-size: 10px;
          color: #94a3b8;
        }
        .mm-card-check {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #4f46e5;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(79, 70, 229, 0.3);
        }

        /* List view */
        .mm-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .mm-list-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 12px;
          border: 1px solid transparent;
          border-radius: 8px;
          background: #fff;
          cursor: pointer;
          transition: all 0.15s;
          text-align: left;
          width: 100%;
        }
        .mm-list-item:hover {
          background: #f8fafc;
          border-color: #e2e8f0;
        }
        .mm-list-item.selected {
          background: #eef2ff;
          border-color: #c7d2fe;
        }
        .mm-list-thumb {
          width: 44px;
          height: 44px;
          border-radius: 6px;
          overflow: hidden;
          flex-shrink: 0;
          background: #f1f5f9;
        }
        .mm-list-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .mm-list-vid-thumb {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #1e293b, #334155);
          color: #94a3b8;
        }
        .mm-list-info {
          flex: 1;
          min-width: 0;
        }
        .mm-list-name {
          display: block;
          font-size: 13px;
          font-weight: 500;
          color: #1e293b;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mm-list-meta {
          font-size: 11px;
          color: #94a3b8;
        }
        .mm-list-check {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #4f46e5;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        /* Upload tab */
        .mm-upload {
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mm-drop-zone {
          width: 100%;
          padding: 60px 20px;
          border: 2px dashed #c7d2fe;
          border-radius: 16px;
          background: linear-gradient(135deg, #f0f5ff 0%, #faf5ff 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          transition: all 0.25s;
          text-align: center;
        }
        .mm-upload.drag-over .mm-drop-zone,
        .mm-drop-zone:hover {
          border-color: #818cf8;
          background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%);
          transform: scale(1.01);
        }
        .mm-drop-icon {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          background: linear-gradient(135deg, #4f46e5, #7c3aed);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(79, 70, 229, 0.2);
        }
        .mm-drop-zone h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
        }
        .mm-drop-zone p {
          margin: 0;
          font-size: 13px;
          color: #94a3b8;
        }

        /* Upload progress */
        .mm-uploading {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 40px;
        }
        .mm-progress-ring {
          position: relative;
          width: 60px;
          height: 60px;
        }
        .mm-progress-ring svg {
          transform: rotate(-90deg);
        }
        .mm-ring-bg {
          fill: none;
          stroke: #e2e8f0;
          stroke-width: 4;
        }
        .mm-ring-fill {
          fill: none;
          stroke: #4f46e5;
          stroke-width: 4;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.3s;
        }
        .mm-progress-text {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #4f46e5;
        }
        .mm-uploading p {
          font-size: 14px;
          font-weight: 600;
          color: #64748b;
          margin: 0;
        }

        /* URL tab */
        .mm-url-tab {
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding-top: 8px;
        }
        .mm-url-input-group label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 8px;
        }
        .mm-url-row {
          display: flex;
          gap: 8px;
        }
        .mm-url-row input {
          flex: 1;
          padding: 10px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 13px;
          outline: none;
          transition: border-color 0.2s;
        }
        .mm-url-row input:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
        }
        .mm-url-preview {
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          max-height: 200px;
        }
        .mm-url-preview img {
          width: 100%;
          max-height: 200px;
          object-fit: contain;
          display: block;
        }
        .mm-url-preview-video {
          height: 120px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #64748b;
          background: linear-gradient(135deg, #1e293b, #334155);
          color: #94a3b8;
        }
        .mm-url-confirm {
          align-self: flex-start;
          padding: 10px 24px;
          background: linear-gradient(135deg, #4f46e5, #6366f1);
          color: #fff;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.2);
        }
        .mm-url-confirm:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(79, 70, 229, 0.3);
        }
        .mm-url-confirm:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Footer */
        .mm-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-top: 1px solid #e2e8f0;
          background: #f8fafc;
        }
        .mm-footer-info {
          flex: 1;
          min-width: 0;
        }
        .mm-footer-selected {
          font-size: 12px;
          color: #4f46e5;
          font-weight: 500;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          display: block;
          max-width: 300px;
        }
        .mm-footer-hint {
          font-size: 12px;
          color: #94a3b8;
        }
        .mm-footer-actions {
          display: flex;
          gap: 8px;
        }
        .mm-btn-cancel {
          padding: 8px 16px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #fff;
          color: #64748b;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .mm-btn-cancel:hover {
          background: #f1f5f9;
        }
        .mm-btn-insert {
          padding: 8px 20px;
          border: none;
          border-radius: 8px;
          background: linear-gradient(135deg, #4f46e5, #6366f1);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.2);
        }
        .mm-btn-insert:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(79, 70, 229, 0.3);
        }
        .mm-btn-insert:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
