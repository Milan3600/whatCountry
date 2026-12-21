
import { useEffect, useState } from "react";
import Confetti from "react-confetti";

export default function ConfettiView() {
    const [dimensions, setDimensions] = useState({
        width: window.innerWidth,
        height: window.innerHeight
    });

    const [reducedMotion, setReducedMotion] = useState(
        () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    useEffect(() => {
        function updateDimensions() {
            setDimensions({
                width: window.innerWidth,
                height: window.innerHeight
            });
        }

        const motionPreference = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        function updateMotionPreference(event) {
            setReducedMotion(event.matches);
        }

        window.addEventListener("resize", updateDimensions);
        motionPreference.addEventListener("change", updateMotionPreference);

        return () => {
            window.removeEventListener("resize", updateDimensions);
            motionPreference.removeEventListener(
                "change",
                updateMotionPreference
            );
        };
    }, []);

    if (reducedMotion) {
        return null;
    }

    return (
        <div className="confetti-view" aria-hidden="true">
            <Confetti
                width={dimensions.width}
                height={dimensions.height}
                numberOfPieces={180}
                recycle={false}
                tweenDuration={5000}
                gravity={0.25}
                colors={[
                    "#315f9e",
                    "#5875a5",
                    "#d4a84f",
                    "#6b9b78",
                    "#e7b85c"
                ]}
            />
        </div>
    );
}
