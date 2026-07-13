'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';
import Logo from '../../../public/cypresslogo.svg';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';

import { useSupabaseUser } from '@/lib/providers/supabase-user-provider';
import LogoutButton from '../global/logout-button';

import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';

const components: {
  title: string;
  href: string;
  description: string;
}[] = [
  {
    title: 'Alert Dialog',
    href: '#',
    description:
      'A modal dialog that interrupts the user with important content and expects a response.',
  },
  {
    title: 'Hover Card',
    href: '#',
    description:
      'For sighted users to preview content available behind a link.',
  },
  {
    title: 'Progress',
    href: '#',
    description:
      'Displays an indicator showing the completion progress of a task.',
  },
  {
    title: 'Scroll-area',
    href: '#',
    description: 'Visually or semantically separates content.',
  },
  {
    title: 'Tabs',
    href: '#',
    description:
      'A set of layered sections of content that are displayed one at a time.',
  },
  {
    title: 'Tooltip',
    href: '#',
    description:
      'A popup that displays information related to an element.',
  },
];

const Header = () => {
  const [path, setPath] = useState('#products');

  const { user } = useSupabaseUser();

  const scrollToSection = (sectionId: string) => {
    setPath(`#${sectionId}`);

    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'User';

  const userAvatar =
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    '';

  return (
    <header
      className="
        p-4
        flex
        justify-center
        items-center
      "
    >
      <Link
        href="/"
        className="
          w-full
          flex
          gap-2
          justify-left
          items-center
        "
      >
        <Image
          src={Logo}
          alt="Cypress Logo"
          width={25}
          height={25}
        />

        <span className="font-semibold dark:text-white">
          cypress
        </span>
      </Link>

      <NavigationMenu className="hidden md:block">
        <NavigationMenuList className="gap-6">
          <NavigationMenuItem>
            <NavigationMenuTrigger
              onClick={() => setPath('#resources')}
              className={cn({
                'dark:text-white': path === '#resources',
                'dark:text-white/40': path !== '#resources',
                'font-normal': true,
                'text-xl': true,
              })}
            >
              Resources
            </NavigationMenuTrigger>

            <NavigationMenuContent>
              <ul
                className="
                  grid
                  gap-3
                  p-6
                  md:w-[400px]
                  lg:grid-cols-[.75fr_1fr]
                "
              >
                <li className="row-span-3">
                  <span
                    className="
                      flex
                      h-full
                      w-full
                      select-none
                      flex-col
                      justify-end
                      rounded-md
                      bg-gradient-to-b
                      from-muted/50
                      to-muted
                      p-6
                    "
                  >
                    Welcome
                  </span>
                </li>

                <ListItem href="#" title="Introduction">
                  Re-usable components built using Radix UI and Tailwind CSS.
                </ListItem>

                <ListItem href="#" title="Installation">
                  How to install dependencies and structure your app.
                </ListItem>

                <ListItem href="#" title="Typography">
                  Styles for headings, paragraphs and lists.
                </ListItem>
              </ul>
            </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <button
                type="button"
                onClick={() => scrollToSection('pricing')}
                className={cn(
                  navigationMenuTriggerStyle(),
                  {
                    'dark:text-white': path === '#pricing',
                    'dark:text-white/40': path !== '#pricing',
                    'font-normal': true,
                    'text-xl': true,
                  }
                )}
              >
                Pricing
              </button>
            </NavigationMenuItem>

          <NavigationMenuItem>
            <button
              type="button"
              onClick={() => scrollToSection('testimonials')}
              className={cn(
                navigationMenuTriggerStyle(),
                {
                  'dark:text-white': path === '#testimonials',
                  'dark:text-white/40':
                    path !== '#testimonials',
                  'font-normal': true,
                  'text-xl': true,
                }
              )}
            >
              Testimonial
            </button>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <aside
        className="
          flex
          w-full
          gap-3
          justify-end
          items-center
        "
      >
        {user ? (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                className="
                  flex
                  items-center
                  gap-3
                  h-11
                  px-3
                "
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={userAvatar}
                    alt={userName}
                  />

                  <AvatarFallback>
                    {userName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-sm font-medium">
                    {userName}
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>

                <ChevronDown className="hidden sm:block h-4 w-4 text-muted-foreground" />
              </Button>
            </PopoverTrigger>

            <PopoverContent
              align="end"
              className="w-64 p-2"
            >
              <div className="px-2 py-2">
                <p className="text-sm font-medium">
                  {userName}
                </p>

                <p className="text-xs text-muted-foreground truncate">
                  {user.email}
                </p>
              </div>

              <div className="my-1 h-px bg-border" />

              <Link
                href="/dashboard"
                className="
                  flex
                  items-center
                  gap-2
                  w-full
                  px-2
                  py-2
                  rounded-md
                  text-sm
                  hover:bg-muted
                  transition-colors
                "
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>

              <div className="my-1 h-px bg-border" />

              <LogoutButton>
                <div
                  className="
                    flex
                    items-center
                    gap-2
                    w-full
                    px-2
                    py-2
                    rounded-md
                    text-sm
                    cursor-pointer
                    hover:bg-muted
                    transition-colors
                  "
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </div>
              </LogoutButton>
            </PopoverContent>
          </Popover>
        ) : (
          <>
            <Link href="/login">
              <Button
                variant="btn-secondary"
                className="p-1 hidden sm:block"
              >
                Login
              </Button>
            </Link>

            <Link href="/signup">
              <Button
                variant="btn-primary"
                className="whitespace-nowrap"
              >
                Sign Up
              </Button>
            </Link>
          </>
        )}
      </aside>
    </header>
  );
};

export default Header;

const ListItem = React.forwardRef<
  React.ElementRef<'a'>,
  React.ComponentPropsWithoutRef<'a'>
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            'group block select-none space-y-1 font-medium leading-none',
            className
          )}
          {...props}
        >
          <div className="text-white text-sm font-medium leading-none">
            {title}
          </div>

          <p
            className="
              group-hover:text-white/70
              line-clamp-2
              text-sm
              leading-snug
              text-white/40
            "
          >
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});

ListItem.displayName = 'ListItem';