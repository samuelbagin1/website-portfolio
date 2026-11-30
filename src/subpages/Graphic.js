import PortfolioGallery from '../components/PortfolioGallery';

export default function Graphic() {
  return (
    <PortfolioGallery
      collection="graphic"
      imageField="image"
      title="Graphic design"
      description="Selected graphic design and visual work by Samuel Bagin."
      itemLabel="Graphic design project"
    />
  );
}
