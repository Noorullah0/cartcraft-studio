import React from 'react';
import { useAdmin } from '../lib/AdminContext';
import MediaLibraryCore from './MediaLibraryCore';
import { Btn } from '../ui';

export default function MediaPicker() {
  const { picker, closePicker } = useAdmin();
  return (
    <div className="a-modal" role="dialog" aria-modal="true" onClick={closePicker}>
      <div className="a-modal__box" onClick={(e) => e.stopPropagation()}>
        <div className="a-card__head"><h2>Choose image</h2><Btn small onClick={closePicker}>Close</Btn></div>
        <MediaLibraryCore picking multiple={picker.multiple} onPick={(urls) => { picker.onPick(urls); closePicker(); }} />
      </div>
    </div>
  );
}
