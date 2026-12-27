'use client'

import { DsDialog } from '@/components/ds/DsDialog'

import './ds.css'

export type TravellerGuideTopic = 'peru' | 'packing' | 'cusco'

const TITLES: Record<TravellerGuideTopic, string> = {
  peru: 'Travelling to Peru',
  packing: 'What to pack',
  cusco: 'Getting to Cusco',
}

export function TravellerGuide({
  topic = 'peru',
  open = true,
  contained = false,
  onClose,
}: {
  topic?: TravellerGuideTopic
  open?: boolean
  contained?: boolean
  onClose?: () => void
}) {
  return (
    <DsDialog
      open={open}
      onClose={onClose ?? (() => undefined)}
      eyebrow="TRAVELLER GUIDE"
      title={TITLES[topic]}
      contained={contained}
      wide
    >
      {topic === 'peru' ? (
        <div className="ds-guide">
          <section>
            <h3>Passport</h3>
            <p>Valid for at least 6 months beyond your travel dates. Keep a physical and digital copy.</p>
          </section>
          <section>
            <h3>Visa</h3>
            <p>Most nationalities receive a free tourist visa on arrival for up to 90 days. Check with your embassy for current requirements.</p>
          </section>
          <section>
            <h3>Vaccinations</h3>
            <p>Yellow fever recommended. Hepatitis A & B, Typhoid, and Rabies advisable for jungle areas. Consult a travel health clinic at least 4 weeks before departure.</p>
          </section>
          <section>
            <h3>Travel insurance</h3>
            <p>Strongly recommended. Ensure your policy covers jungle activities, altitude, and medical evacuation from remote areas.</p>
          </section>
        </div>
      ) : null}
      {topic === 'packing' ? (
        <div className="ds-guide">
          <section>
            <h3>Documents & essentials</h3>
            <ul>
              <li>Passport</li>
              <li>Personal medication</li>
              <li>Pocket money</li>
            </ul>
          </section>
          <section>
            <h3>Clothing & footwear</h3>
            <ul>
              <li>Rain poncho or waterproof jacket</li>
              <li>Warm clothing for the road trip and cold nights</li>
              <li>Long pants of light fabric and light colour & trekking socks</li>
              <li>Long-sleeved shirts or T-shirts made of light fabric</li>
              <li>Light shoes for the indoor area</li>
              <li>Sunglasses & cap</li>
            </ul>
          </section>
          <section>
            <h3>Field equipment</h3>
            <ul>
              <li>Small backpack for a daily excursion</li>
              <li>Battery-powered head torch (flashlight)</li>
              <li>Bathing suit and towel</li>
              <li>Binoculars</li>
              <li>Sunscreen & insect repellent</li>
            </ul>
          </section>
          <section>
            <h3>Mindset</h3>
            <p>Lots of energy & hunger for learning and new adventures</p>
          </section>
        </div>
      ) : null}
      {topic === 'cusco' ? (
        <div className="ds-guide">
          <section>
            <h3>Flights to Cusco</h3>
            <p>
              Fly into Alejandro Velasco Astete International Airport (CUZ). Direct flights from Lima (LIM) with LATAM
              and Avianca, approximately 1.5 hours. Lima connects to major international hubs.
            </p>
          </section>
          <section>
            <h3>Acclimatisation – important</h3>
            <p>
              Cusco sits at 3,400 m.a.s.l. We strongly recommend arriving 1–2 days before your experience starts. Rest,
              drink coca tea, avoid alcohol. Your departure at 4:30 AM means resting the day before is especially
              important.
            </p>
          </section>
          <section>
            <h3>Our pickup</h3>
            <p>
              We pick you up at 4:30–5:00 AM from your hotel or the main plaza in Cusco. Share your hotel name after
              booking and we’ll confirm the exact time.
            </p>
          </section>
        </div>
      ) : null}
    </DsDialog>
  )
}
