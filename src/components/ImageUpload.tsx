import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface ImageUploadProps {
  onImageSelect: (base64Image: string) => void;
  disabled?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelect, disabled }) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg')) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        onImageSelect(base64);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Пожалуйста, выберите изображение в формате JPEG или PNG');
    }
  }, [onImageSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/jpg': [],
    },
    maxFiles: 1,
    disabled: disabled,
  });

  return (
    <div
      {...getRootProps()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8px 12px',
        backgroundColor: disabled ? '#ccc' : '#f0f0f0',
        border: '1px dashed #999',
        borderRadius: '8px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s',
      }}
    >
      <input {...getInputProps()} />
      <span style={{ fontSize: '20px' }}></span>
      <span style={{ marginLeft: '8px', fontSize: '14px' }}>
        {isDragActive ? 'Отпустите изображение' : 'Загрузить фото'}
      </span>
    </div>
  );
};

export default ImageUpload;