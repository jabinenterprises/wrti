import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, MapPin, Volume2, ExternalLink } from 'lucide-react';
import Button from './Button';

interface Tree {
  id: string;
  name: string;
  species: string;
  family: string;
  description: string;
  lat: number;
  lng: number;
  audio_url: string;
}

interface TreeModalProps {
  tree: Tree;
  onClose: () => void;
}

const TreeModal: React.FC<TreeModalProps> = ({ tree, onClose }) => {
  const navigate = useNavigate();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  const handleViewDetails = () => {
    onClose();
    navigate(`/tree/${tree.id}`);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl transform transition-all duration-300 scale-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{tree.name}</h3>
            <p className="text-gray-600">{tree.species}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Description */}
        <p className="text-gray-700 mb-6 line-clamp-3">
          {tree.description}
        </p>

        {/* Tree Info */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-gray-600">Family:</span>
            <span className="font-medium text-gray-900">{tree.family}</span>
          </div>
          
          <div className="flex items-center space-x-3 text-sm">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">Location:</span>
            <span className="font-medium text-gray-900">
              {tree.lat.toFixed(4)}, {tree.lng.toFixed(4)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Button
            onClick={handleViewDetails}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            View Details & Audio
          </Button>
          
          <Button
            onClick={onClose}
            variant="outline"
            className="px-4"
          >
            Close
          </Button>
        </div>

        {/* Audio Indicator */}
        <div className="flex items-center justify-center mt-4 text-sm text-gray-500">
          <Volume2 className="h-4 w-4 mr-2" />
          <span>Audio guide available</span>
        </div>
      </div>
    </div>
  );
};

export default TreeModal;