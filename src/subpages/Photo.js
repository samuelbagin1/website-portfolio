import PortfolioGallery from '../components/PortfolioGallery';

export default function Photo() {
  return (
    <PortfolioGallery
      collection="photo"
      imageField="photo"
      title="Photography"
      description="Selected photographs and visual studies by Samuel Bagin."
      itemLabel="Photograph"
      showCaptions={false}
    />
  );
}
