import Image from "next/image"
import Link from "next/link"
import LogoSvg from "./Logo.svg"

interface LogoProps {
  href?: string
  size?: "sm" | "md" | "lg"
  showText?: boolean
  className?: string
}

const sizeMap = {
  sm: { icon: 32, text: "text-lg" },
  md: { icon: 40, text: "text-xl" },
  lg: { icon: 48, text: "text-2xl" },
}

export function Logo({
  href = "/",
  size = "md",
  showText = true,
  className = "",
}: LogoProps) {
  const { icon, text } = sizeMap[size]

  const content = (
    <div className={`flex items-center gap-2 ${className}`}>
      <Image
        src={LogoSvg}
        alt="MindWell Logo"
        width={icon}
        height={icon}
        className="rounded-xl"
      />
      {showText && (
        <span className={`${text} font-bold text-gray-900`}>MindWell</span>
      )}
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="flex items-center gap-2">
        {content}
      </Link>
    )
  }

  return content
}

export default Logo
