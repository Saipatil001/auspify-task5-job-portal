import { colorFor, initials } from "../utils.js";

// Coloured square with the company's initials
export default function CompanyLogo({ name, size = "md" }) {
  return (
    <span className={`logo ${size}`} style={{ background: colorFor(name) }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
