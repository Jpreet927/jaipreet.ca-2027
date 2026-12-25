import { Gradient } from "./Gradient";
import JPGlass from "./JPGlass/JPGlass";

const Hero = () => {
  return (
    <section className="w-screen h-screen flex justify-center items-center">
      <div className="relative">
        <div className="absolute top-1/2 left-1/2 z-10 w-1/2 max-w-175 -translate-x-1/2 -translate-y-1/2">
          <JPGlass
            modelSrc="/jp-glass.glb"
            transparency={0.7}
            aberration={3}
            bloom={2}
            bloomColor="#e0f2ffff"
          />
        </div>
        <Gradient />
      </div>
    </section>
  );
};

export default Hero;
