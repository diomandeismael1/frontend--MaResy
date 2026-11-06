import { useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Camera, X } from 'lucide-react';
import {
  uploadPropertyImages,
  activateProperty,
} from '../../../features/properties/myRentalPropertiesSlice';

export default function StepMonthlyPhotos() {
  const dispatch = useDispatch();

  const {
    createdProperty,
    uploading,
    loading,
    error,
  } = useSelector((s) => s.myRentalProperties);

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);
  const submittingRef = useRef(false);

  // ADD FILES (avec libération mémoire des anciennes URLs blob)
  function addFiles(newFiles) {
    setLocalError(null);
    const validFiles = newFiles.filter((f) => f.type.startsWith('image/'));
    const combined = [...files, ...validFiles].slice(0, 8);

    setFiles(combined);
    setPreviews(combined.map((file) => URL.createObjectURL(file)));
  }

  // DRAG & DROP
  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      addFiles(Array.from(e.dataTransfer.files));
    },
    [files]
  );

  // REMOVE FILE
  function removeFile(index) {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    setPreviews(updatedFiles.map((file) => URL.createObjectURL(file)));
  }

  // UPLOAD
  async function handleUpload() {
    if (files.length === 0 || submittingRef.current || uploading || loading) return;
    submittingRef.current = true;
    try {
      const result = await dispatch(
        uploadPropertyImages({ propertyId: createdProperty.id, files })
      );
      if (uploadPropertyImages.fulfilled.match(result)) {
        await dispatch(activateProperty(createdProperty.id));
      }
    } finally {
      submittingRef.current = false;
    }
  }

  // SKIP
  async function handleSkip() {
    if (submittingRef.current || uploading || loading) return;
    submittingRef.current = true;
    try {
      await dispatch(activateProperty(createdProperty.id));
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-sm font-medium mb-4">
            Étape 3
          </div>
          <h2 className="text-3xl font-bold text-slate-800">Photos du logement</h2>
        </div>

        {/* AFFICHAGE DES ERREURS */}
        {(error || localError) && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-2xl mb-6 text-sm font-medium">
            {localError || error}
          </div>
        )}

        {/* DROPZONE */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer ${
            dragOver ? 'border-indigo-400 bg-indigo-50/60' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <input
            id="photo-input"
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => addFiles(Array.from(e.target.files))}
          />

          <label htmlFor="photo-input" className="cursor-pointer block">
            <div className="mb-4 flex justify-center text-indigo-600">
              <Camera className="w-12 h-12" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700">
              Ajoutez des photos de votre logement
            </h3>
            <p className="text-slate-500 mt-2">
              Glissez-déposez vos images ou cliquez pour parcourir
            </p>
            <p className="text-slate-400 text-xs mt-3">
              Formats : PNG, JPG, WEBP • Compression WebP automatique pour réseaux mobiles 3G/4G
            </p>
          </label>
        </div>

        {/* PREVIEWS */}
        {previews.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {previews.map((src, index) => (
              <div key={index} className="relative group overflow-hidden rounded-2xl aspect-square">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* BOUTONS */}
        <div className="flex flex-col md:flex-row gap-4 mt-10">
          <button
            type="button"
            onClick={handleSkip}
            disabled={uploading || loading}
            className="flex-1 py-4 rounded-2xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50"
          >
            Ajouter plus tard
          </button>

          <button
            type="button"
            onClick={handleUpload}
            disabled={files.length === 0 || uploading || loading}
            className="flex-1 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50"
          >
            {uploading || loading ? 'Envoi en cours...' : `Publier avec ${files.length} photo(s)`}
          </button>
        </div>
      </div>
    </div>
  );
}
