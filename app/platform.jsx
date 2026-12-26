import { FaGithub, FaLinkedin, FaYoutube, FaXTwitter } from "react-icons/fa6";

const logos = {
  GitHub: [FaGithub, "text-ink"],
  LinkedIn: [FaLinkedin, "text-linkedin"],
  YouTube: [FaYoutube, "text-youtube"],
  X: [FaXTwitter, "text-ink"],
};

export default function Platform({ name }) {
  const [Logo, color] = logos[name];
  return (
    <span className="platform inline-flex items-center gap-[0.65em] align-middle">
      <Logo aria-hidden="true" className={`size-[1.1em] ${color}`} />
      {name}
    </span>
  );
}
