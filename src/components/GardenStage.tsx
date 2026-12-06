import { gardenStage } from '../lib/garden';
const assets = ['/pixel/garden/seed.svg','/pixel/garden/sprout.svg','/pixel/garden/leaves.svg','/pixel/garden/bud.svg','/pixel/garden/bloom.svg'];
export default function GardenStage({ value, target }: {value:number; target:number}) {
  const stage = gardenStage(value, target);
  return <img className="garden-stage" src={assets[stage]} alt="" aria-hidden="true"/>;
}
