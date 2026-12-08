import React from 'react';
import { PageHeader, Card } from '../ui';
import MediaLibraryCore from './MediaLibraryCore';

export default function Media() {
  return (
    <>
      <PageHeader title="Media Library" subtitle="All your images in one place. Click an image to add a description, copy its link, replace or delete it." />
      <Card><MediaLibraryCore /></Card>
    </>
  );
}
