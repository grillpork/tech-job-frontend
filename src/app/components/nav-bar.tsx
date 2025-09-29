import { siteConfig } from "@/config/site"
import clsx from "clsx"
import Link from "next/link"

const NavBar = () => {
    function linkStyles(arg0: { color: string }): import("clsx").ClassValue {
        throw new Error("Function not implemented.")
    }

  return (
    <div>
        <ul className="hidden lg:flex gap-4 justify-start ml-2">
          {siteConfig.navItems.map((item) => (
            <div key={item.href}>
              <Link
                className={clsx(
                  linkStyles({ color: "foreground" }),
                  "data-[active=true]:text-primary data-[active=true]:font-medium"
                )}
                color="foreground"
                href={item.href}
              >
                <div className="relative group inline-block">
                  <span>{item.label}</span>
                  <div className="absolute left-0 top-full h-0.5 w-0 bg-blue-500 transition-all duration-300 group-hover:w-full"></div>
                </div>
              </Link>
            </div>
          ))}
        </ul>
    </div>
  )
}
export default NavBar