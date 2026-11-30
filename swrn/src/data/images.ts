/**
 * Supplied brand photography, extracted from the SWRN Internal Brand Guidelines (Edition 02).
 * Replace or extend with the full-resolution campaign masters when they are available.
 *
 * Note (guidelines p.15): the necklace in the Midnight portrait is a styling reference,
 * not a SWRN piece. Use those frames as campaign mood only, never as product imagery.
 */
export const photo = {
  lightPortrait: {
    src: "/images/light-portrait.jpg",
    width: 1006,
    height: 1240,
    alt: "A woman in a sheer ivory drape beneath pale stone arches, sculpted gold-tone earrings catching the light",
  },
  lightPortraitWide: {
    src: "/images/light-portrait-wide.jpg",
    width: 1006,
    height: 696,
    alt: "A woman turning towards the light, sculpted gold-tone earrings at her cheek",
  },
  lightArches: {
    src: "/images/light-arches.jpg",
    width: 986,
    height: 1062,
    alt: "Pale stone arches with sheer curtains moving in daylight",
  },
  lightArchesCurtain: {
    src: "/images/light-arches-curtain.jpg",
    width: 876,
    height: 1062,
    alt: "A colonnade of soft arches, sheer fabric lifting in a morning breeze",
  },
  midnightArches: {
    src: "/images/midnight-arches.jpg",
    width: 664,
    height: 715,
    alt: "A dark arcade of arches with a narrow line of evening light on polished stone",
  },
  midnightPortrait: {
    src: "/images/midnight-portrait.jpg",
    width: 1526,
    height: 1062,
    alt: "A woman in black tailoring lit by a single pool of blue evening light",
  },
  midnightPortraitTall: {
    src: "/images/midnight-portrait-tall.jpg",
    width: 716,
    height: 1062,
    alt: "A woman in a black off-shoulder dress, composed and lit against deep blue",
  },
  fabric: {
    src: "/images/fabric.jpg",
    width: 1024,
    height: 1240,
    alt: "Ivory silk folding in a long, soft curve",
  },
  fabricWide: {
    src: "/images/fabric-wide.jpg",
    width: 1024,
    height: 786,
    alt: "Ivory silk folding in a long, soft curve",
  },
  blossoms: {
    src: "/images/blossoms.jpg",
    width: 878,
    height: 1063,
    alt: "A branch of white blossoms resting off-centre on blush paper",
  },
  blossomsWide: {
    src: "/images/blossoms-wide.jpg",
    width: 1384,
    height: 1063,
    alt: "A branch of white blossoms resting off-centre on blush paper",
  },
  packaging: {
    src: "/images/packaging.jpg",
    width: 1276,
    height: 690,
    alt: "The SWRN slate drawer box opened to show a floral pendant and studs, beside a slate pouch, brand card and care card",
  },
  packagingReveal: {
    src: "/images/packaging-reveal.jpg",
    width: 400,
    height: 310,
    alt: "A floral cluster pendant and matching studs resting on the blush insert of the SWRN drawer box",
  },
  afterHoursTailoring: {
    src: "/images/after-hours-tailoring.jpg",
    width: 324,
    height: 429,
    alt: "A woman in a black blazer, seated, a small floral pendant at her collar",
  },
  afterHoursEvening: {
    src: "/images/after-hours-evening.jpg",
    width: 324,
    height: 243,
    alt: "A woman tilting her head back in evening light, a floral drop earring at her ear",
  },
  afterHoursDrops: {
    src: "/images/after-hours-drops.jpg",
    width: 324,
    height: 241,
    alt: "A pair of floral cluster drop earrings on gold-tone hoops resting on dark stone",
  },
  detailEarring: {
    src: "/images/detail-earring.jpg",
    width: 400,
    height: 470,
    alt: "Close view of a sculpted gold-tone earring worn beside the cheek",
  },
} as const;

export type Photo = (typeof photo)[keyof typeof photo];
