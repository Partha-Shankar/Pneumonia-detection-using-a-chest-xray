import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Youtube } from 'lucide-react';

const VideoPlayerPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Retrieve the video data passed from the previous page
  const video = location.state?.video;

  // Handle case if user goes to this URL directly without clicking a video
  if (!video) {
    return (
      <div className="text-white p-10 text-center">
        <p>No video selected.</p>
        <button onClick={() => navigate(-1)} className="text-cyan-400 mt-4">Go Back</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center">
      
      {/* Back Button */}
      <div className="w-full max-w-5xl mb-6">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Library
        </button>
      </div>

      {/* Video Player Container */}
      <div className="w-full max-w-5xl bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
        <div className="aspect-video w-full">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&rel=0`}
            title={video.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>

        {/* Video Details Below Player */}
        <div className="p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{video.title}</h1>
              <div className="flex items-center gap-2 text-cyan-400 text-sm font-medium mb-6">
                <Youtube className="w-4 h-4" />
                <span>YouTube Embed</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{video.views} views</span>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50">
            <h3 className="text-lg font-semibold text-white mb-2">Description</h3>
            <p className="text-slate-300 leading-relaxed">
              {video.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerPage;