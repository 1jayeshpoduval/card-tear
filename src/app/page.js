"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

export default function Home() {
  const dottedLineRef = useRef();

  const [isDragging, setIsDragging] = useState(false);
  const [isCardFullyTorn, setIsCardFullyTorn] = useState(false);
  const [tearDirection, setTearDirection] = useState(1); // 1 for LTR -1 for RTL

  const pointerPositionXCard = useMotionValue(0);

  // Watching pointerPosition to decide if the card is fully torn
  useEffect(() => {
    const unsubscribe = pointerPositionXCard.on("change", (val) => {
      if (val >= 375)
        if (tearDirection === 1) {
          setIsCardFullyTorn(true);
        } else setIsCardFullyTorn(true);
      else setIsCardFullyTorn(false);
    });

    return unsubscribe;
  }, [tearDirection]);

  // Pointer events
  useEffect(() => {
    const handlePointerUp = () => {
      setIsDragging(false);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    if (isDragging) {
      window.addEventListener("pointerup", handlePointerUp);
    } else {
      window.removeEventListener("pointerup", handlePointerUp);
    }

    return () => {
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isDragging]);

  // Calculate the card tear on pointer move
  const handlePointerMove = (e) => {
    const { left, right } = dottedLineRef.current.getBoundingClientRect();
    if (isDragging && tearDirection === 1) {
      const pointerXCard = Math.abs(e.clientX - left);
      pointerPositionXCard.set(pointerXCard);
    } else if (isDragging && tearDirection === -1) {
      const pointerXCard = Math.abs(e.clientX - right);
      pointerPositionXCard.set(pointerXCard);
    }
  };

  const handlePointerDown = (e) => {
    const { left, right } = dottedLineRef.current.getBoundingClientRect();
    /* Convert to abs to get rid of negative values */
    if (Math.abs(e.clientX - left) < Math.abs(e.clientX - right)) {
      setTearDirection(1);
    } else setTearDirection(-1);
    setIsDragging(true);
  };

  // Smooth out the cut animation. ALways smooth out before transforming as useSpring works best with numbers (in this case useTransform outputs string)
  const smoothPointerPositionXCard = useSpring(pointerPositionXCard, {
    mass: 0.75,
    stiffness: 160,
    damping: 20,
  });

  const pointerValues = [0, 100, 150, 200, 250, 300, 350, 390, 400];
  const rotationValues = [0, 3, 5.5, 8, 10.5, 13, 15.5, 25, 40]; // To keep the code DRY instead of repeating the useTransforms with -ve rotation values for RTL tear

  // Transform pointer values to rotate degrees for card tear
  const cardRotate = useTransform(
    smoothPointerPositionXCard,
    pointerValues,
    rotationValues.map((rotationValue) => {
      if (tearDirection === 1) {
        return `${-rotationValue}deg`;
      } else return `${rotationValue}deg`;
    }),
  );

  return (
    <section
      className="flex h-screen items-center justify-center overflow-clip bg-neutral-100 font-sans"
      onPointerDown={handlePointerDown}
    >
      <div
        className="flex h-[600px] w-[400px] flex-col"
        style={{
          cursor: `url("/scissors-${tearDirection === 1 ? "0" : "180"}.svg"), auto`,
        }}
      >
        <div className="flex flex-col gap-8 bg-white pb-8 shadow-lg select-none">
          <img
            className="w-full max-w-full"
            src="/dune-artwork.jpg"
            alt="Artwork of movie Dune"
          />
          <div className="grid grid-cols-4 gap-4 px-6">
            <div className="col-span-2 flex flex-col gap-1">
              <span className="text-foreground/55 text-sm font-medium">
                Location
              </span>
              <span className="text-foreground text-xl font-semibold tracking-tight">
                Westfield, Chatswood
              </span>
            </div>
            <div className="col-span-2 flex flex-col gap-1">
              <span className="text-foreground/55 text-sm font-medium">
                Date
              </span>
              <span className="text-foreground text-xl font-semibold tracking-tight">
                27 March 2024
              </span>
            </div>
            <div className="col-span-2 flex flex-col gap-1">
              <span className="text-foreground/55 text-sm font-medium">
                Time
              </span>
              <span className="text-foreground text-xl font-semibold tracking-tight">
                9:00 PM
              </span>
            </div>
            <div className="col-span-2 flex flex-col gap-1">
              <span className="text-foreground/55 text-sm font-medium">
                Seats
              </span>
              <span className="text-foreground text-xl font-semibold tracking-tight">
                H8, H9, H10, H11
              </span>
            </div>
          </div>
        </div>
        <motion.div
          className="relative flex h-full items-center justify-center bg-white shadow-lg select-none"
          style={{
            rotate: cardRotate,
            transformOrigin: tearDirection === 1 ? "top right" : "top left",
          }}
          animate={{
            y: isCardFullyTorn ? 400 : 0,
          }}
          transition={{
            type: "tween",
            ease: "easeInOut",
            duration: 0.2,
          }}
        >
          <div
            className="absolute -top-[15px] h-[30px] w-full after:absolute after:top-[15px] after:h-[1px] after:w-full after:content-[''] after:[background:linear-gradient(to_right,var(--color-neutral-400)_0%,var(--color-neutral-400)_50%,transparent_50%,transparent_100%)_0_0/_0.75rem_1px]"
            ref={dottedLineRef}
            onPointerMove={handlePointerMove}
          ></div>
          <img
            src="/barcode.png"
            alt="Barcode"
            className="h-1/2 w-full max-w-[80%]"
          />
        </motion.div>
      </div>
    </section>
  );
}
