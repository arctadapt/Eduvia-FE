import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export default function PageLines() {
  const artwork = useRef(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".sheaf", {
          opacity: 0,
          scale: 0.82,
          rotate: -8,
          duration: 1.2,
          ease: "power3.out",
          stagger: 0.12,
        });
        gsap.to(".sheaf-inner", {
          rotation: 4,
          duration: 8,
          ease: "sine.inOut",
          stagger: 0.8,
          repeat: -1,
          yoyo: true,
        });
      });
      return () => media.revert();
    },
    { scope: artwork },
  );
  return (
    <div ref={artwork} aria-hidden="true" className="page-lines">
      {["back", "front"].map((group) => (
        <div key={group} className={"sheaf " + group}>
          <div className="sheaf-inner">
            {Array.from({ length: 42 }, (_, i) => (
              <i key={i} style={{ "--page": i }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
