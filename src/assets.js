export const imagePaths={
 bg:'assets/backgrounds/mission_city.jpg',
 playerRun:'assets/sprites/player_run.png',playerIdle:'assets/sprites/player_idle.png',
 playerFire:'assets/sprites/player_fire.png',playerJump:'assets/sprites/player_jump.png',
 soldierRun:'assets/sprites/enemy_soldier_run.png',soldierFire:'assets/sprites/enemy_soldier_fire.png',soldierIdle:'assets/sprites/enemy_soldier_idle.png',
 heavyRun:'assets/sprites/enemy_heavy_run.png',heavyFire:'assets/sprites/enemy_heavy_fire.png',heavyIdle:'assets/sprites/enemy_heavy_idle.png',
 hummer:'assets/sprites/hummer.png',hummerDamaged:'assets/sprites/hummer_damaged.png',
 hostage:'assets/sprites/hostage.png',boss:'assets/sprites/boss.png',explosion:'assets/sprites/explosion.png'
};
export async function loadImages(){
 const entries=await Promise.all(Object.entries(imagePaths).map(([k,p])=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve([k,i]);i.onerror=()=>reject(new Error(`Asset failed: ${p}`));i.src=p;})));
 return Object.fromEntries(entries);
}
