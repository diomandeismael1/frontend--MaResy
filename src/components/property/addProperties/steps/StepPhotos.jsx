import { useState, useCallback } from 'react';
import { Camera, X } from 'lucide-react';

import { useDispatch, useSelector } from 'react-redux';

import {
  uploadPropertyImages,
  activateProperty,
} from '../../../../features/properties/myPropertiesSlice';

export default function StepPhotos() {

  const dispatch = useDispatch();

  const {
    createdProperty,
    uploading,
    uploadedCount,
    error,
  } = useSelector((state) => state.myProperties);

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [dragOver, setDragOver] = useState(false);

  // DRAG & DROP

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);

    const droppedFiles = Array.from(
      e.dataTransfer.files
    ).filter((file) =>
      file.type.startsWith('image/')
    );

    addFiles(droppedFiles);

  }, [files]);

  // ADD FILES

  function addFiles(newFiles) {

    const combined = [
      ...files,
      ...newFiles,
    ].slice(0, 8);

    setFiles(combined);

    setPreviews(
      combined.map((file) =>
        URL.createObjectURL(file)
      )
    );
  }

  // REMOVE FILE

  function removeFile(index) {
    const updatedFiles =
      files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    setPreviews(
      updatedFiles.map((file) =>
        URL.createObjectURL(file)
      )
    );
  }

  // UPLOAD

  async function handleUpload() {
    if (files.length === 0) return;
    const result =
      await dispatch(
        uploadPropertyImages({
          propertyId: createdProperty.id,
          files, 
        })
      );
    if (
      uploadPropertyImages.fulfilled.match(result)
    ) {
      dispatch(
        activateProperty(createdProperty.id)
      );
    }
  }

  // SKIP

  function handleSkip() {
    dispatch(
      activateProperty(createdProperty.id)
    );
  }

  return (
    <div className="max-w-3xl mx-auto">

      {/* CARD */}

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">

        {/* HEADER */}

        <div className="mb-8">

          <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-500 px-4 py-2 rounded-full text-sm font-medium mb-4">
            Étape 3
          </div>

          <h2 className="text-3xl font-bold text-slate-800">
            Photos du logement
          </h2>

          <p className="text-slate-500 mt-2 leading-relaxed">
            Les annonces avec photos reçoivent
            jusqu'à <span className="font-semibold text-slate-700">
              3× plus de réservations
            </span>.
          </p>

        </div>

        {/* ERROR */}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-500 px-4 py-3 rounded-2xl mb-6 text-sm">
            {error}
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

          className={`
            border-2
            border-dashed
            rounded-3xl
            p-10
            text-center
            transition-all
            duration-200
            cursor-pointer
            ${
              dragOver
                ? 'border-rose-400 bg-rose-50'
                : 'border-slate-200 hover:border-slate-300'
            }
          `}
        >

          <input
            id="photo-input"
            type="file"
            multiple
            accept="image/*"
            className="hidden"

            onChange={(e) =>
              addFiles(
                Array.from(e.target.files)
              )
            }
          />

          <label
            htmlFor="photo-input"
            className="cursor-pointer block"
          >

            <div className=" flex text-6xl mb-4">
              <Camera className=" text-slate-400 " />
            </div>

            <h3 className="text-lg font-semibold text-slate-700">
              Ajoutez des photos de votre logement
            </h3>

            <p className="text-slate-500 mt-2">
              Glissez-déposez vos images
              ou cliquez pour parcourir
            </p>

            <p className="text-slate-400 text-sm mt-4">
              PNG, JPG, WEBP • Compression WebP automatique pour réseaux mobiles 3G/4G • 8 photos max
            </p>
          </label>
        </div>

        {/* PREVIEW GRID */}

        {previews.length > 0 && (

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">

            {previews.map((src, index) => (

              <div
                key={index}
                className="relative group overflow-hidden rounded-2xl aspect-square"
              >

                <img
                  src={src}
                  alt=""
                  className="
                    w-full
                    h-full
                    object-cover
                    transition
                    duration-300
                    group-hover:scale-105
                  "
                />

                {/* OVERLAY */}

                <div className="
                  absolute inset-0
                  bg-black/0
                  group-hover:bg-black/20
                  transition
                " />

                {/* MAIN PHOTO */}

                {index === 0 && (
                  <div className="
                    absolute bottom-3 left-3
                    bg-black/70
                    text-white
                    text-xs
                    px-3 py-1
                    rounded-full
                    backdrop-blur-sm
                  ">
                    Principale
                  </div>
                )}

                {/* REMOVE BUTTON */}

                <button
                  onClick={() => removeFile(index)}

                  className="
                    absolute top-3 right-3
                    w-8 h-8
                    rounded-full
                    bg-black/70
                    text-white
                    flex items-center justify-center
                    opacity-0
                    group-hover:opacity-100
                    transition
                    hover:bg-red-500
                  "
                >
                  <X className="w-4 h-4" />
                </button>

              </div>

            ))}

          </div>

        )}

        {/* PROGRESS */}

        {uploading && (

          <div className="mt-8">

            <div className="flex justify-between text-sm text-slate-500 mb-2">

              <span>
                Upload des images...
              </span>

              <span>
                {uploadedCount} / {files.length}
              </span>

            </div>

            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">

              <div
                className="
                  h-full
                  bg-rose-500
                  rounded-full
                  transition-all
                  duration-300
                "

                style={{
                  width: `${
                    files.length > 0
                      ? (uploadedCount / files.length) * 100
                      : 0
                  }%`,
                }}
              />

            </div>

          </div>

        )}

        {/* FOOTER BUTTONS */}

        <div className="flex flex-col md:flex-row gap-4 mt-10">

          <button
            onClick={handleSkip}
            disabled={uploading}

            className="
              flex-1
              py-4
              rounded-2xl
              border
              border-slate-200
              text-slate-700
              font-semibold
              hover:bg-slate-50
              transition
            "
          >
            Ajouter plus tard
          </button>

          <button
            onClick={handleUpload}

            disabled={
              files.length === 0 || uploading
            }

            className="
              flex-1
              py-4
              rounded-2xl
              bg-rose-500
              hover:bg-rose-600
              text-white
              font-semibold
              shadow-lg
              hover:shadow-xl
              transition
              disabled:opacity-50
            "
          >

            {uploading ? (

              <span className="flex items-center justify-center gap-3">

                <span className="
                  w-5 h-5
                  border-2
                  border-white
                  border-t-transparent
                  rounded-full
                  animate-spin
                " />

                Upload...

              </span>

            ) : (
              `Publier avec ${files.length} photo${files.length > 1 ? 's' : ''}`
            )}

          </button>

        </div>

      </div>

    </div>
  );
}