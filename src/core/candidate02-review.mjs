import {supernaturalOptions} from './supernatural-route.mjs';
import {groundedInspectionReview} from './cd001-review.mjs';
// Explicit integration review only. The original campaign and pinned releases
// remain unchanged. The smoke route exercises the same systems with a known cast.
export function candidate02Options(seed,roster={},smoke=false){return {...supernaturalOptions(seed,roster),persistentBarrier:true,continuousPresentation:true,torsoInspection:true,groundedCabin:false,modularPanel:true,tensionReview:true,characterDistress:true,contextualAudio:true,roleIdle:true,mutationReviewArtwork:'director',doorFault:smoke?'half':'random',...(smoke?{stages:2,startFloor:2,encounterFactory:groundedInspectionReview}:{})};}
