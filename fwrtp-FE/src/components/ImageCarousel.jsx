import useEmblaCarousel from "embla-carousel-react";
import { useEffect } from "react";

function ImageCarousel({ images }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  useEffect(() => {
    if (!emblaApi) return;
  }, [emblaApi]);

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
        No Image
      </div>
    );
  }

  return (
    <div className="overflow-hidden relative" ref={emblaRef}>
      <div className="flex">
        {images.map((img, index) => (
          <div key={index} className="flex-[0_0_100%] h-48">
            <img
              src={img}
              alt={`product-${index}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
      <button
        onClick={() => emblaApi.scrollPrev()}
        className="absolute cursor-pointer left-2 top-1/2 -translate-y-1/2 bg-white/80 p-1 rounded-full"
      >
        ‹
      </button>

      <button
        onClick={() => emblaApi.scrollNext()}
        className="absolute cursor-pointer right-2 top-1/2 -translate-y-1/2 bg-white/80 p-1 rounded-full"
      >
        ›
      </button>
    </div>
  );
}

export default ImageCarousel;
