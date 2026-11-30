import { Hero } from "@/components/sections/home/Hero";
import { Categories } from "@/components/sections/home/Categories";
import { BrandIntro } from "@/components/sections/home/BrandIntro";
import { Bestsellers } from "@/components/sections/home/Bestsellers";
import { Chapters } from "@/components/sections/home/Chapters";
import { Moments } from "@/components/sections/home/Moments";
import { GiftTeaser } from "@/components/sections/home/GiftTeaser";
import { Craft } from "@/components/sections/home/Craft";
import { Stories } from "@/components/sections/home/Stories";
import { Newsletter } from "@/components/sections/Newsletter";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <BrandIntro />
      <Bestsellers />
      <Chapters />
      <Moments />
      <GiftTeaser />
      <Craft />
      <Stories />
      <Newsletter />
    </>
  );
}
