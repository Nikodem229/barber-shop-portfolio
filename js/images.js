const IMAGES = {
  gallery: {
    interior: 'https://images.unsplash.com/photo-1675599193884-38c7a5ceecbc?w=800&q=80&auto=format&fit=crop',
    tools: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400&q=80&auto=format&fit=crop',
    beard: 'https://images.unsplash.com/photo-1743779035881-9205ef92f1ce?w=400&q=80&auto=format&fit=crop',
  },
  works: [
    {
      src: 'https://images.unsplash.com/photo-1568339434343-2a640a1a9946?w=700&h=900&fit=crop',
      alt: 'Męski skin fade — widok z góry po strzyżeniu',
      label: 'Skin fade',
    },
    {
      src: 'https://images.unsplash.com/photo-1599834562135-b6fc90e642ca?w=600&h=500&fit=crop',
      alt: 'Sharp fade — profil po strzyżeniu',
      label: 'Sharp fade',
    },
    {
      src: 'https://images.unsplash.com/photo-1578390432942-d323db577792?w=600&h=500&fit=crop',
      alt: 'Textured crop — fryzura po strzyżeniu',
      label: 'Textured crop',
    },
    {
      src: 'https://images.unsplash.com/photo-1630827020718-3433092696e7?w=900&h=500&fit=crop',
      alt: 'Wypielęgnowana broda — efekt po konturowaniu',
      label: 'Broda & kontur',
    },
    {
      src: 'https://images.unsplash.com/photo-1743779035881-9205ef92f1ce?w=600&h=500&fit=crop',
      alt: 'Precyzyjne konturowanie brody',
      label: 'Kontur brody',
    },
    {
      src: 'https://images.unsplash.com/photo-1630821816375-248e9e483742?w=900&h=500&fit=crop',
      alt: 'Combo — fade i stylizacja brody',
      label: 'Combo',
    },
  ],
  team: {
    marek: 'https://images.unsplash.com/photo-1532710093739-9470acff878f?w=400&h=600&fit=crop&crop=faces',
    kamil: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop&crop=faces',
    piotr: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=600&fit=crop&crop=faces',
  },
  barberAvatar(size = 96) {
    return {
      marek: `https://images.unsplash.com/photo-1532710093739-9470acff878f?w=${size}&h=${size}&fit=crop&crop=faces`,
      kamil: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=${size}&h=${size}&fit=crop&crop=faces`,
      piotr: `https://images.unsplash.com/photo-1560250097-0b93528c311a?w=${size}&h=${size}&fit=crop&crop=faces`,
    };
  },
};
