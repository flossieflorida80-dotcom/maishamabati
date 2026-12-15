import { Hero } from '@/components/home/hero'
import { Comparison, Contact, Faq, OrderingProcess, Solutions, WhyChoose } from '@/components/home/info-sections'
import { FeaturedProducts, RangeSections, ShopByColourAndGauge, ShopByProfile } from '@/components/home/shop-sections'

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <ShopByProfile />
      <ShopByColourAndGauge />
      <RangeSections />
      <WhyChoose />
      <Solutions />
      <Comparison />
      <OrderingProcess />
      <Faq />
      <Contact />
    </>
  )
}
