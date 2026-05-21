import React from 'react';
import { Newspaper, Calendar, User, ArrowRight, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const Blogs = () => {
  const blogs = [
    {
      id: 1,
      title: '10 Essential Tips for Faster Pneumonia Recovery',
      excerpt: 'Discover evidence-based strategies to accelerate your healing process and regain your strength safely and effectively.',
      image: 'https://placehold.co/600x400/1e293b/06b6d4?text=Recovery+Tips',
      author: 'Dr. Sarah Mitchell',
      date: 'Jan 15, 2025',
      readTime: '5 min read',
      category: 'Recovery',
    },
    {
      id: 2,
      title: 'Understanding Your Chest X-Ray Results',
      excerpt: 'Learn how to interpret common findings in chest X-rays and what they mean for your respiratory health journey.',
      image: 'https://placehold.co/600x400/1e293b/06b6d4?text=X-Ray+Guide',
      author: 'Dr. James Chen',
      date: 'Jan 12, 2025',
      readTime: '7 min read',
      category: 'Education',
    },
    {
      id: 3,
      title: 'Nutrition Guide: Foods That Boost Lung Health',
      excerpt: 'A comprehensive guide to anti-inflammatory foods and nutrients that support respiratory system recovery.',
      image: 'https://placehold.co/600x400/1e293b/06b6d4?text=Nutrition',
      author: 'Dr. Emily Rodriguez',
      date: 'Jan 10, 2025',
      readTime: '6 min read',
      category: 'Nutrition',
    },
    {
      id: 4,
      title: 'When to Seek Emergency Care: Warning Signs',
      excerpt: 'Critical symptoms that require immediate medical attention during pneumonia recovery and post-treatment.',
      image: 'https://placehold.co/600x400/1e293b/06b6d4?text=Emergency+Care',
      author: 'Dr. Michael Park',
      date: 'Jan 8, 2025',
      readTime: '4 min read',
      category: 'Safety',
    },
    {
      id: 5,
      title: 'Mental Health During Physical Recovery',
      excerpt: 'Addressing the psychological aspects of illness and recovery with proven coping strategies and support resources.',
      image: 'https://placehold.co/600x400/1e293b/06b6d4?text=Mental+Health',
      author: 'Dr. Lisa Thompson',
      date: 'Jan 5, 2025',
      readTime: '8 min read',
      category: 'Wellness',
    },
    {
      id: 6,
      title: 'Exercise After Pneumonia: A Safe Return',
      excerpt: 'Step-by-step guide to gradually reintroducing physical activity without compromising your recovery.',
      image: 'https://placehold.co/600x400/1e293b/06b6d4?text=Exercise+Guide',
      author: 'Dr. David Kumar',
      date: 'Jan 3, 2025',
      readTime: '6 min read',
      category: 'Fitness',
    },
  ];

  const getCategoryColor = (category) => {
    const colors = {
      Recovery: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      Education: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      Nutrition: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      Safety: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      Wellness: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      Fitness: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    };
    return colors[category] || colors.Recovery;
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-900/40">
          <Newspaper className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Health Articles</h2>
          <p className="text-sm text-slate-400">Expert insights and medical guidance</p>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog, index) => (
          <motion.article
            key={blog.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -8 }}
            className="group relative bg-slate-800/40 backdrop-blur-md rounded-2xl overflow-hidden border border-slate-700/50 hover:border-cyan-500/30 transition-all duration-300 shadow-lg hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] cursor-pointer"
          >
            {/* Featured Image */}
            <div className="relative aspect-video overflow-hidden bg-slate-900">
              <img
                src={blog.image}
                alt={blog.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              
              {/* Category Badge */}
              <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md ${getCategoryColor(blog.category)}`}>
                {blog.category}
              </div>

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent opacity-60" />
            </div>

            {/* Content */}
            <div className="p-5 space-y-3">
              <h3 className="text-lg font-bold text-white line-clamp-2 group-hover:text-cyan-400 transition-colors leading-tight">
                {blog.title}
              </h3>
              
              <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
                {blog.excerpt}
              </p>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-2 border-t border-slate-700/50">
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>{blog.author}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{blog.date}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{blog.readTime}</span>
                </div>
              </div>

              {/* Read More Button */}
              <button className="w-full mt-3 bg-slate-700/50 hover:bg-cyan-600 text-slate-300 hover:text-white py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-cyan-900/30">
                Read Article
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Glow Effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/5 to-transparent" />
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
};

export default Blogs;