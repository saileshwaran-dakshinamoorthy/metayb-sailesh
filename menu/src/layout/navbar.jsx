import { ModeToggle } from "../components/mode-toggle";

const Navbar = () => {
  return (
    <div className="p-2 text-center font-['Comic_Sans_MS','Chalkboard_SE','cursive'] flex  justify-between">
      <div></div>
      <h6>Yum - Yum 😋</h6>
      <div className="text-end">
        <ModeToggle />
      </div>
    </div>
  );
};

export default Navbar;
