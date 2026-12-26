import { FaGithub, FaLinkedin, FaYoutube, FaXTwitter } from "react-icons/fa6";

const logos = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  YouTube: FaYoutube,
  X: FaXTwitter,
};

export default function Platform({ name }) {
  const Logo = logos[name];
  return (
    <span className="platform">
      <Logo aria-hidden="true" className={name.toLowerCase()} />
      {name}
    </span>
  );
}
