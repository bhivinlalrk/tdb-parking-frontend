import type { ReactNode } from 'react';
import type { VehicleType } from '@/api/types';

const Wheel = ({ x, r = 5 }: { x: number; r?: number }) => (
  <circle cx={x} cy={36 - r} r={r - 1.5} fill="none" stroke="currentColor" strokeWidth="3" />
);

const DRAWINGS: Record<VehicleType, ReactNode> = {
  bike: (
    <>
      <Wheel x={14} r={9} />
      <Wheel x={50} r={9} />
      <path
        d="M14 27L23 17H40L50 27M37 8H43L50 27M23 17L29 28H38L42 17"
        fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
      />
      <path d="M12 13H27L30 18H18Z M29 17Q34 9 41 13L42 19H30Z M28 22H39L37 30H30Z" fill="currentColor" />
    </>
  ),
  car: (
    <>
      <path
        fillRule="evenodd" fill="currentColor"
        d="M5 30V22Q5 19 9 18L16 17L23 9Q25 7 28 7H39Q42 7 44 9L51 17L56 19Q60 20 60 24V30H55A7 7 0 0 0 41 30H24A7 7 0 0 0 10 30ZM21 17H31V11H28Q26 11 25 12ZM34 17H46L41 12Q40 11 38 11H34Z"
      />
      <Wheel x={17} r={6} />
      <Wheel x={48} r={6} />
    </>
  ),
  bus: (
    <>
      <path
        fillRule="evenodd" fill="currentColor"
        d="M3 30V8Q3 4 7 4H56Q60 4 61 8L62 20V30H56A7 7 0 0 0 42 30H22A7 7 0 0 0 8 30ZM8 9V17H17V9ZM20 9V17H29V9ZM32 9V17H41V9ZM45 9V25H50V9ZM53 9V17H58L57 9Z"
      />
      <Wheel x={15} r={6} />
      <Wheel x={49} r={6} />
    </>
  )
};

/** Decorative. The name of the type is always written next to it. */
const VehicleIcon = ({ type }: { type: VehicleType }) => (
  <svg aria-hidden="true" viewBox="0 0 64 40" className="h-10 w-16">{DRAWINGS[type]}</svg>
);

export default VehicleIcon;
