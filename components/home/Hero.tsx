import { Gradient, config } from "./Gradient";
import JPGlass from "./JPGlass/JPGlass";

const Hero = () => {
  return (
    <section className="w-screen h-screen flex justify-center items-center">
      <div className="relative">
        <div className="absolute top-1/2 left-1/2 z-10 lg:w-1/3 md:w-1/2 w-full -translate-x-1/2 -translate-y-1/2">
          <JPGlass
            modelSrc="/jp-glass.glb"
            className="w-full"
            transparency={1}
            gradient={config}
            refraction={1}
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
