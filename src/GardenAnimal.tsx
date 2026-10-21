import './GardenAnimal.css'
const positions:Record<string,string>={chicken:'0% 0%',rabbit:'100% 0%',duck:'0% 100%',cow:'100% 100%'}
export default function GardenAnimal({animal,className=''}:{animal:string;className?:string}){
 return <span className={`garden-animal ${className}`} aria-hidden="true"><span style={{backgroundPosition:positions[animal]??positions.chicken}}/></span>
}
