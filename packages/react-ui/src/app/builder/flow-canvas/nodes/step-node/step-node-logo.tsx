import { BrandLogos } from '@/app/builder/brand-logos';
import { ImageWithColorBackground } from '@/components/ui/image-with-color-background';
import { cn } from '@/lib/utils';
import React from 'react';

const StepNodeLogo = ({
  isSkipped,
  logoUrl,
  displayName,
}: {
  isSkipped: boolean;
  logoUrl: string;
  displayName: string;
}) => {
  // Helper to find defined brand logo
  const findBrandLogo = () => {
    if (!logoUrl) return null;
    const lowerUrl = logoUrl.toLowerCase();
    const lowerName = displayName.toLowerCase();
    
    // Check known keys
    const keys = Object.keys(BrandLogos);
    for (const key of keys) {
        if (lowerUrl.includes(key) || lowerName.includes(key)) {
            return BrandLogos[key];
        }
    }
    return null;
  };

  const BrandIcon = findBrandLogo();

  return (
    <div
      className={cn('flex items-center justify-center rounded-sm w-full h-full', {
        'opacity-80': isSkipped,
      })}
    >
      {BrandIcon ? (
         <div className="w-6 h-6">
            <BrandIcon />
         </div>
      ) : (
        <ImageWithColorBackground
            src={logoUrl}
            alt={displayName}
            key={logoUrl + displayName}
            border={false}
            className="w-full h-full p-2 object-contain"
        />
      )}
    </div>
  );
};

export { StepNodeLogo };
