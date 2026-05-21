import React from 'react';
import { Youtube, Clock, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const YouTubeVideos = () => {
  const navigate = useNavigate();
  const handleWatchVideo = (video) => {
    // This sends the user to your new page and passes the video data along
    navigate('/video-player', { state: { video } });
  };
  const videos = [
    {
      id: 1, 
      title: 'Pneumonia: Causes, Symptoms, Diagnosis & Treatments',
      videoId: 'vp8FXgcunfE',
      thumbnail: 'https://i.ytimg.com/vi/vp8FXgcunfE/hqdefault.jpg',
      duration: '4:53',
      views: '148K',
      description: 'A comprehensive nurse guide on what pneumonia is, how it is diagnosed, and the common treatments used.'
    },
    {
      id: 2, 
      title: 'Antibiotics for Respiratory Infections (Pneumonia, Side Effects)',
      videoId: 'gzkawuoIr-w',
      thumbnail: 'https://i.ytimg.com/vi/gzkawuoIr-w/hqdefault.jpg',
      duration: '5:41',
      views: '39K',
      description: 'Learn about the best antibiotics for pneumonia and respiratory infections, including potential side effects.'
    },
    {
      id: 3, 
      title: 'How long does it take to recover from pneumonia?',
      videoId: 'XyP279iVZj8',
      thumbnail: 'https://i.ytimg.com/vi/XyP279iVZj8/hqdefault.jpg',
      duration: '0:51',
      views: '29K',
      description: 'A quick overview of the typical recovery timeline for pneumonia and what factors influence healing speed.'
    },
    {
      id: 4, 
      title: '4 Warning Signs of Pneumonia',
      videoId: 'GNjzapyrEN0',
      thumbnail: 'https://i.ytimg.com/vi/GNjzapyrEN0/hqdefault.jpg',
      duration: '2:10',
      views: '397K',
      description: 'Cleveland Clinic explains the critical warning signs of pneumonia that indicate you need immediate medical attention.'
    },
    {
      id: 5, 
      title: 'Why is pneumonia so dangerous?',
      videoId: 'K_r-kMJjh8Y',
      thumbnail: 'https://i.ytimg.com/vi/K_r-kMJjh8Y/hqdefault.jpg',
      duration: '4:28',
      views: '2.8M',
      description: 'An educational animation explaining how pneumonia attacks the lungs alveoli and why it can be severe.'
    },
    {
      id: 6, 
      title: 'Essential Guide for Pneumonia Recovery: Medicines, Diet & Exercises',
      videoId: 'mkSPUlscWCY',
      thumbnail: 'https://i.ytimg.com/vi/mkSPUlscWCY/hqdefault.jpg',
      duration: '0:55',
      views: '32K',
      description: 'A quick essential guide covering the three pillars of recovery: medication, proper diet, and lung exercises.'
    },
    {
      id: 7, 
      title: 'Pulmonary Rehab at Home: LUNG EXERCISES',
      videoId: 'dDEgplcTJrw',
      thumbnail: 'https://i.ytimg.com/vi/dDEgplcTJrw/hqdefault.jpg',
      duration: '5:27',
      views: '62K',
      description: 'Learn techniques to stop shortness of breath and rehab your lungs at home using simple movements.'
    },
    {
      id: 8, 
      title: 'Breathing exercises to clear lungs after pneumonia',
      videoId: 'DBuPbYjPpao',
      thumbnail: 'https://i.ytimg.com/vi/DBuPbYjPpao/hqdefault.jpg',
      duration: '13:09',
      views: '653K',
      description: 'A physiotherapist demonstrates specific breathing exercises to help clear lungs after a pneumonia infection.'
    },
    {
      id: 9, 
      title: 'Lung Exercises: Open Chest Expands Lungs',
      videoId: 'iIrAUL_VmiU',
      thumbnail: 'https://i.ytimg.com/vi/iIrAUL_VmiU/hqdefault.jpg',
      duration: '9:24',
      views: '2.4M',
      description: 'Yoga-style exercises designed to open the chest and expand lung capacity for better breathing.'
    },
    {
      id: 10, 
      title: 'How to clear phlegm from your chest | Active cycle of breathing',
      videoId: 'adoNwg8dgGc',
      thumbnail: 'https://i.ytimg.com/vi/adoNwg8dgGc/hqdefault.jpg',
      duration: '4:18',
      views: '190K',
      description: 'Demonstration of the Active Cycle of Breathing Technique (ACBT) to effectively clear sputum and phlegm.'
    },
    {
      id: 11, 
      title: 'Autogenic Drainage Technique | Clear Mucus from Lungs',
      videoId: 'Vizf195JPoE',
      thumbnail: 'https://i.ytimg.com/vi/Vizf195JPoE/hqdefault.jpg',
      duration: '2:39',
      views: '210K',
      description: 'Step-by-step guide on Autogenic Drainage, a self-clearing technique to move mucus out of the lungs.'
    },
    {
      id: 12, 
      title: 'Top 10 BEST Foods to Eat for Pneumonia',
      videoId: '1T66elMRLGM',
      thumbnail: 'https://i.ytimg.com/vi/1T66elMRLGM/hqdefault.jpg',
      duration: '9:42',
      views: '56K',
      description: 'A breakdown of the best nutrient-rich foods to support your immune system and lungs during recovery.'
    },
    {
      id: 13, 
      title: 'Pneumonia Diet | Foods for Pneumonia Patients',
      videoId: 'XNXAyRMZmI8',
      thumbnail: 'https://i.ytimg.com/vi/XNXAyRMZmI8/hqdefault.jpg',
      duration: '3:35',
      views: '135K',
      description: 'Detailed diet advice for pneumonia patients, focusing on what to eat to speed up healing.'
    },
    {
      id: 14, 
      title: 'Top 10 Foods to AVOID with Pneumonia',
      videoId: 'EHY10qWPeQ0',
      thumbnail: 'https://i.ytimg.com/vi/EHY10qWPeQ0/hqdefault.jpg',
      duration: '9:42',
      views: '18K',
      description: 'Learn which foods can increase mucus production or inflammation and should be avoided during recovery.'
    },
    {
      id: 15, 
      title: 'Recovering from Pneumonia (Sleep & Fatigue)',
      videoId: '0QKtOx3ufvY',
      thumbnail: 'https://i.ytimg.com/vi/0QKtOx3ufvY/hqdefault.jpg',
      duration: '2:46',
      views: '9.4K',
      description: 'Tips on managing fatigue and finding comfortable sleeping positions while recovering from pneumonia.'
    },
]

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-900/40">
          <Youtube className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Video Library</h2>
          <p className="text-sm text-slate-400">Expert-curated recovery guides</p>
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video, index) => (
          <motion.div
            key={video.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -8 }}
            className="group relative bg-slate-800/40 backdrop-blur-md rounded-2xl overflow-hidden border border-slate-700/50 hover:border-cyan-500/30 transition-all duration-300 shadow-lg hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]"
          >
            {/* 1. LINK WRAPPING THE THUMBNAIL */}
            <div 
              onClick={() => handleWatchVideo(video)} 
              className="cursor-pointer block"
            >
              <div className="relative aspect-video overflow-hidden bg-slate-900">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                
                {/* Play Button Overlay */}
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-all flex items-center justify-center">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="w-16 h-16 bg-cyan-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.6)]"
                  >
                    <Youtube className="w-8 h-8 text-white ml-1" />
                  </motion.div>
                </div>

                {/* Duration Badge */}
                <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-white font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {video.duration}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-5 space-y-3">
              <h3 className="text-lg font-semibold text-white line-clamp-2 group-hover:text-cyan-400 transition-colors">
                {video.title}
              </h3>
              
              <p className="text-sm text-slate-400 line-clamp-2">
                {video.description}
              </p>

              {/* Stats */}
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{video.views} views</span>
                </div>
              </div>

              {/* 2. LINK AS THE BUTTON */}
              {/* Note: changed from <button> to <a> to be a valid link, but kept the styles */}
              <div 
              onClick={() => handleWatchVideo(video)} 
              className="cursor-pointer block"
            >
                Watch Now
              </div>
            </div>

            {/* Glow Effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/5 to-transparent" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default YouTubeVideos;