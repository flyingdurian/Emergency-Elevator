// Match character art to the approved dark, muted photographic hospital palette.
// Preserve original atlas files and apply the same grade to every attached part.
export function characterGrade({rear=false,dim=false}={}){
 const brightness=rear?.70:dim?.64:.73;
 return 'brightness('+brightness+') saturate(.74) sepia(.07)';
}
