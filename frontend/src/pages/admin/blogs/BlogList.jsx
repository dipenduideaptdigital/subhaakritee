import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { blogsApi } from '../../../api/blogs';
import { useAdminContentList } from '../../../hooks/useAdminContentList';
import TrashRowActions from '../../../components/admin/TrashRowActions';
import Can from '../../../components/shared/Can';
import { 
  FileText, Plus, Edit3, Trash2, Search, 
  ExternalLink, AlertCircle, Clock, Eye,
  CheckCircle, FileEdit, Archive
} from 'lucide-react';

const TABS = [
  { id: 'ALL', label: 'All Posts' },
  { id: 'PUBLISHED', label: 'Published', icon: CheckCircle },
  { id: 'DRAFT', label: 'Drafts', icon: FileEdit },
  { id: 'SCHEDULED', label: 'Scheduled', icon: Clock },
  { id: 'ARCHIVED', label: 'Archived', icon: Archive },
  { id: 'TRASHED', label: 'Trashed', icon: Trash2 }
];

const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!targetDate) return;
    
    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = new Date(targetDate).getTime() - now;

      if (distance < 0) {
        setTimeLeft('Publishing soon...');
        return;
      }

      const d = Math.floor(distance / (1000 * 60 * 60 * 24));
      const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((distance % (1000 * 60)) / 1000);

      let timeString = '';
      if (d > 0) timeString += `${d}d `;
      if (h > 0 || d > 0) timeString += `${h}h `;
      timeString += `${m}m ${s}s`;

      setTimeLeft(timeString);
    };

    updateTimer(); 
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (!timeLeft) return null;

  return (
    <div className="flex items-center gap-1.5 mt-1.5 text-[10px] font-mono font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-500/20 w-fit transition-colors">
      <Clock className="w-3 h-3 animate-pulse" />
      <span>Live in: {timeLeft}</span>
    </div>
  );
};

const BlogList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');
  const [isDeleting, setIsDeleting] = useState(null);
  const isTrash = activeTab === 'TRASHED';
  const { records: blogs, loading, error, reload: fetchBlogs } = useAdminContentList(blogsApi.getAdminBlogs, isTrash);

  const handleDelete = async (id) => {
    if (isDeleting || !window.confirm('Move this blog to Trash? You can restore it later.')) return;
    try {
      setIsDeleting(id);
      await blogsApi.deleteBlogPost(id);
      fetchBlogs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to move blog to Trash.');
    } finally {
      setIsDeleting(null);
    }
  };

  const handleTrashAction = async (id, action) => {
    if (isDeleting) return;
    const restoring = action === 'restore';
    const message = restoring
      ? 'Restore this blog as a draft? It will not go live automatically.'
      : 'Permanently delete this blog? This also removes its related records and cannot be undone.';
    if (!window.confirm(message)) return;
    try {
      setIsDeleting(id);
      if (restoring) await blogsApi.restoreBlogPost(id);
      else await blogsApi.permanentlyDeleteBlogPost(id);
      fetchBlogs();
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to complete this Trash action.');
    } finally {
      setIsDeleting(null);
    }
  };

  const filteredBlogs = blogs.filter(blog => {
    const matchesTab = isTrash
      ? Boolean(blog.deletedAt)
      : !blog.deletedAt && (activeTab === 'ALL' || blog.status === activeTab);
    const matchesSearch = blog.title?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getStatusBadge = (blog) => {
    if (blog.deletedAt) {
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold uppercase bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"><Trash2 className="w-3 h-3" /> Trashed</span>;
    }
    let badge = null;
    switch (blog.status) {
      case 'PUBLISHED': 
        badge = <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 uppercase tracking-wider transition-colors duration-300">Published</span>;
        break;
      case 'DRAFT': 
        badge = <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 uppercase tracking-wider transition-colors duration-300">Draft</span>;
        break;
      case 'SCHEDULED': 
        badge = <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 flex items-center gap-1 uppercase tracking-wider transition-colors duration-300"><Clock className="w-3 h-3"/> Scheduled</span>;
        break;
      case 'ARCHIVED': 
        badge = <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 uppercase tracking-wider transition-colors duration-300">Archived</span>;
        break;
      default: 
        badge = <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 uppercase tracking-wider transition-colors duration-300">{blog.status}</span>;
    }

    return (
      <div className="flex flex-col items-start gap-1">
        {badge}
        {blog.status === 'SCHEDULED' && blog.publishedAt && (
          <CountdownTimer targetDate={blog.publishedAt} />
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-zinc-900 dark:border-t-zinc-100 dark:border-b-zinc-100"></div>
        <p className="mt-4 text-zinc-500 dark:text-zinc-400 font-medium">Loading blogs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 transition-colors duration-300">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-zinc-900 dark:text-zinc-100" /> Blog Posts
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Manage articles, news, and publications.</p>
        </div>
        <Link 
          to="/admin/blogs/create" 
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 dark:bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 dark:hover:bg-blue-500 transition-colors shadow-sm focus:ring-2 focus:ring-blue-600/20"
        >
          <Plus className="w-4 h-4" /> Create New Post
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl flex items-center gap-3 transition-colors duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 dark:text-red-400" /> 
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Main Content Area */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 overflow-hidden transition-colors duration-300">
        
        {/* TABS NAVIGATION */}
        <div className="flex border-b border-zinc-100 dark:border-zinc-800 px-6 gap-6 bg-zinc-50/50 dark:bg-zinc-900/50 overflow-x-auto transition-colors duration-300">
          {TABS.map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              disabled={Boolean(isDeleting)}
              className={`py-3.5 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                activeTab === tab.id 
                  ? 'border-zinc-950 dark:border-white text-zinc-950 dark:text-white font-bold' 
                  : 'border-transparent text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300'
              }`}
            >
              {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Toolbar */}
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-4 bg-zinc-50/50 dark:bg-zinc-800/50 transition-colors duration-300">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            </div>
            <input
              type="text"
              placeholder="Search articles by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-zinc-200 dark:border-zinc-700 rounded-xl leading-5 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-500 transition-colors sm:text-sm"
            />
          </div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
            {filteredBlogs.length} Articles
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 transition-colors duration-300">
            <thead className="bg-zinc-50/70 dark:bg-zinc-800/50 transition-colors duration-300">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Article</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Author & Stats</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800 transition-colors duration-300">
              {filteredBlogs.length > 0 ? filteredBlogs.map((blog) => (
                <tr key={blog.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      {blog.featuredImage ? (
                        <img src={blog.featuredImage.thumbnailUrl || blog.featuredImage.url} alt="" className="w-12 h-12 rounded-lg object-cover border border-zinc-200 dark:border-zinc-700" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 dark:text-zinc-500 border border-zinc-200 dark:border-zinc-700 transition-colors"><FileText className="w-5 h-5"/></div>
                      )}
                      <div>
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">{blog.title}</span>
                        <div className="flex gap-2 mt-1.5">
                          {blog.categories?.slice(0,2).map(c => (
                            <span key={c.id} className="text-[10px] bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20 px-2 py-0.5 rounded font-semibold transition-colors duration-300">
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(blog)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-zinc-900 dark:text-zinc-100 font-medium">{blog.author?.name}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-2 mt-1">
                      <Eye className="w-3 h-3"/> {blog.viewCount} views • {blog.readingTime} min
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      
                      {blog.deletedAt ? (
                        <TrashRowActions
                          permissionPrefix="blog"
                          onRestore={() => handleTrashAction(blog.id, 'restore')}
                          onPermanentDelete={() => handleTrashAction(blog.id, 'permanent')}
                          disabled={Boolean(isDeleting)}
                        />
                      ) : (
                        <>
                          <Can permission="blog.preview">
                            <a href={`/blog/${blog.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors" title="Preview Article">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </Can>
    
                          <Can permission="blog.edit">
                            <Link to={`/admin/blogs/edit/${blog.id}`} className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors" title="Edit Article">
                              <Edit3 className="w-4 h-4" />
                            </Link>
                          </Can>
    
                          <Can permission="blog.delete">
                            <button onClick={() => handleDelete(blog.id)} disabled={Boolean(isDeleting)} className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50" title="Move Article to Trash">
                              {isDeleting === blog.id ? <div className="w-4 h-4 border-2 border-red-600 dark:border-red-400 border-t-transparent rounded-full animate-spin"></div> : <Trash2 className="w-4 h-4" />}
                            </button>
                          </Can>
                        </>
                      )}

                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="4" className="text-center py-12 text-zinc-500 dark:text-zinc-400 italic">{isTrash ? "No trashed blogs found." : "No blogs found."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BlogList;