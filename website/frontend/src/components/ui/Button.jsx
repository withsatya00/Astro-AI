import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

// Site button. Renders a router <Link> (to), an <a> (href) or a <button>.
// variant: primary (green), gold (outlined gold, fills on hover), outline (green outline), soft (honey chip).
// size: sm | md | lg. icon: leading Icon name. arrow: trailing arrow that nudges on hover.
const VARIANTS = {
  primary:
    'text-white bg-[linear-gradient(180deg,#6DB032_0%,#5E9F19_45%,#4C8008_100%)] shadow-[0_10px_22px_-10px_rgba(76,128,8,0.75),inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-2px_0_rgba(0,0,0,0.12)] hover:shadow-[0_16px_30px_-12px_rgba(76,128,8,0.85),0_0_0_4px_rgba(134,181,69,0.18),inset_0_1px_0_rgba(255,255,255,0.3)] hover:brightness-[1.05]',
  gold:
    'text-leaf-900 bg-white ring-2 ring-inset ring-honey-300 shadow-[0_8px_20px_-14px_rgba(185,139,39,0.7)] hover:ring-honey-500 hover:bg-[linear-gradient(180deg,#FFF9E6,#FBEFC8)] hover:shadow-[0_14px_28px_-14px_rgba(185,139,39,0.75),0_0_0_4px_rgba(232,199,102,0.2)]',
  outline:
    'text-leaf-700 bg-white ring-2 ring-inset ring-leaf-200 hover:text-white hover:ring-leaf-600 hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] hover:shadow-[0_12px_26px_-12px_rgba(76,128,8,0.75)]',
  soft:
    'text-leaf-800 bg-honey-100 ring-1 ring-inset ring-honey-200 hover:bg-leaf-600 hover:text-white hover:ring-leaf-600 hover:shadow-[0_10px_20px_-12px_rgba(76,128,8,0.7)]',
};
const SIZES = {
  sm: 'h-9 gap-1.5 px-4 text-[14px]',
  md: 'h-11 gap-2 px-5 text-[15px]',
  lg: 'h-[54px] gap-2.5 px-7 text-[16.5px]',
};
const ICON = { sm: 'h-4 w-4', md: 'h-[18px] w-[18px]', lg: 'h-5 w-5' };

export default function Button({ to, href, variant = 'primary', size = 'md', icon, arrow = false, className = '', children, ...rest }) {
  const classes =
    `group/btn relative isolate inline-flex select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-full font-semibold ` +
    `transition-[transform,box-shadow,background-color,color,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ` +
    `hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-leaf-300/50 ` +
    `motion-reduce:transition-none motion-reduce:hover:translate-y-0 [-webkit-tap-highlight-color:transparent] ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const inner = (
    <>
      {/* light sweep across the button on hover / press */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-[60%] -z-0 w-[45%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-0 transition-[left,opacity] duration-700 ease-out group-hover/btn:left-[120%] group-hover/btn:opacity-100 group-active/btn:left-[120%] group-active/btn:opacity-100 motion-reduce:hidden"
      />
      {icon && <Icon name={icon} className={`relative ${ICON[size]} transition-transform duration-300 group-hover/btn:scale-110`} strokeWidth={2} />}
      <span className="relative">{children}</span>
      {arrow && <Icon name="arrow" className={`relative ${ICON[size]} transition-transform duration-300 group-hover/btn:translate-x-1`} strokeWidth={2.2} />}
    </>
  );
  if (to) return <Link to={to} className={classes} {...rest}>{inner}</Link>;
  if (href) return <a href={href} className={classes} {...rest}>{inner}</a>;
  return <button type="button" className={classes} {...rest}>{inner}</button>;
}
