import { profile } from "../data/profile";
export default function Footer() {
  return (
    <footer>
      <div>{profile.name}</div>
      <small>
        © {new Date().getFullYear()} {profile.name}
      </small>
      <small>Built with React + WebGL</small>
    </footer>
  );
}
