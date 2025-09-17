import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import SidebarLinkGroup from './SidebarLinkGroup';
import Logo from '../../assets/images/fracs_logo.png';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const { pathname } = location;

  const trigger = useRef(null);
  const sidebar = useRef(null);

  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded');
  const [sidebarExpanded, setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true'
  );

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  // persist sidebar expansion
  useEffect(() => {
    localStorage.setItem('sidebar-expanded', sidebarExpanded.toString());
    if (sidebarExpanded) {
      document.querySelector('body')?.classList.add('sidebar-expanded');
    } else {
      document.querySelector('body')?.classList.remove('sidebar-expanded');
    }
  }, [sidebarExpanded]);

    // auto-close sidebar on navigation links when on mobile/ipad (below lg breakpoint)
    useEffect(() => {
        const onLinkClick = (e) => {
            if (!sidebar.current) return;
            const anchor = e.target.closest && e.target.closest('a');
            if (!anchor) return;
            // only consider anchors inside our sidebar
            if (!sidebar.current.contains(anchor)) return;
            const href = anchor.getAttribute('href');
            if (!href) return;
            // ignore hash anchors and external links
            if (href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) return;
            // treat internal route (starts with /) as navigation: close sidebar on small screens
            if (href.startsWith('/') && typeof window !== 'undefined' && window.innerWidth < 1024) {
                setSidebarOpen(false);
            }
        };

        document.addEventListener('click', onLinkClick);
        return () => document.removeEventListener('click', onLinkClick);
    }, [setSidebarOpen]);

  // Get user details from localStorage
  const user = JSON.parse(localStorage.getItem('user'));
  const role_id = parseInt(user.role_id);
  const renderOfficerSidebarItem = (role_id) => {
    if(role_id === 2 ){
        return(
            <>
                {/* Events */}
                <SidebarLinkGroup
                    activeCondition={
                    pathname === '/' || pathname.includes('dashboard')
                    }
                >
                    {(handleClick, open) => (
                        <>
                            <NavLink
                            to="#"
                            className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                (pathname === '/' || pathname.includes('dashboard')) &&
                                'bg-graydark dark:bg-meta-4'
                            }`}
                            onClick={(e) => {
                                e.preventDefault();
                                sidebarExpanded
                                ? handleClick()
                                : setSidebarExpanded(true);
                            }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672Zm-7.518-.267A8.25 8.25 0 1 1 20.25 10.5M8.288 14.212A5.25 5.25 0 1 1 17.25 10.5" />
                                </svg>
                                <span>Event Management</span>
                            </NavLink>

                            {/* Dropdown Menu */}
                            <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                        <NavLink
                                            to="/student/events"
                                            className={({ isActive }) =>
                                            'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                            (isActive ? '!text-white' : '')
                                            }
                                        >
                                            {/* Events icon */}
                                            <svg className="w-5 h-5 mr-2 text-gray-400 group-hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                                            Events
                                        </NavLink>
                                    </li>
                                    
                                </ul>
                            </div>
                        </>
                    )}
                </SidebarLinkGroup>

                {/* User Management */}
                <SidebarLinkGroup
                    activeCondition={
                    pathname === '/' || pathname.includes('dashboard')
                    }
                >
                    {(handleClick, open) => (
                        <>
                            <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672Zm-7.518-.267A8.25 8.25 0 1 1 20.25 10.5M8.288 14.212A5.25 5.25 0 1 1 17.25 10.5" />
                                </svg>
                                <span>User Management</span>
                            </NavLink>

                            {/* Dropdown Menu */}
                            <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                        <NavLink
                                            to="/student/organization/users"
                                            className={({ isActive }) =>
                                            'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                            (isActive ? '!text-white' : '')
                                            }
                                        >
                                            {/* Users icon */}
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
                                            </svg>
                                            Users
                                        </NavLink>
                                    </li>
                                </ul>
                            </div>
                        </>
                    )}
                </SidebarLinkGroup>
            </>
        )
    }
  }

  const renderSidebar = (role_id) =>{

    if(role_id === 1 || role_id === 2) {
      return (
        <aside
        ref={sidebar}
        className={`absolute left-0 top-0 z-9999 flex h-screen w-72.5 flex-col overflow-y-hidden
            bg-gray-900/90 backdrop-blur-xl border-r border-white/10 shadow-xl
            duration-300 ease-linear dark:bg-gray-900/90
            lg:static lg:translate-x-0
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >

            {/* Sidebar Header */}
          <div className="flex flex-col items-start gap-2 px-6 py-6">
            <div className="flex flex-row justify-center items-center w-full">
            {/* Logo + Brand */}
            <div className="w-full flex justify-between items-center">
                <div className="flex items-center gap-3">
                <img
                    src={Logo}
                    alt="FRACS Logo"
                    className="h-14 w-auto drop-shadow-lg"
                />
                <span className="text-2xl font-bold text-white tracking-wide">
                    FRACS
                </span>
                </div>
            </div>

            {/* Collapse Button (mobile) */}
            <button
                ref={trigger}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-controls="sidebar"
                aria-expanded={sidebarOpen}
                className="ml-4 rounded-lg border border-white/20 p-1.5 shadow-sm lg:hidden text-white hover:bg-white/10 transition-colors"
            >
                <svg
                className="fill-current"
                width="20"
                height="18"
                viewBox="0 0 20 18"
                xmlns="http://www.w3.org/2000/svg"
                >
                <path d="M19 8.175H2.98748L9.36248 1.6875C9.69998 1.35 9.69998 0.825 9.36248 0.4875C9.02498 0.15 8.49998 0.15 8.16248 0.4875L0.399976 8.3625C0.0624756 8.7 0.0624756 9.225 0.399976 9.5625L8.16248 17.4375C8.31248 17.5875 8.53748 17.7 8.76248 17.7C8.98748 17.7 9.17498 17.625 9.36248 17.475C9.69998 17.1375 9.69998 16.6125 9.36248 16.275L3.02498 9.8625H19C19.45 9.8625 19.825 9.4875 19.825 9.0375C19.825 8.55 19.45 8.175 19 8.175Z" />
                </svg>
            </button>
            </div>
        </div>


          {/* <!-- SIDEBAR CONTENT --> */}
          <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
            <nav className="mt-5  px-4 lg:mt-9 lg:px-6">
              {/* Example Menu Group */}
              <div>
                <h3 className="mb-4 ml-4 text-sm font-semibold text-gray-400">
                  MENU
                </h3>

                <ul className="mb-6 flex flex-col gap-1.5">
                    {/* Dashboard */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                        <>
                            <NavLink
                            to="#"
                            className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600 dark:hover:bg-meta-4 ${
                                (pathname === '/' || pathname.includes('dashboard')) &&
                                'bg-graydark dark:bg-meta-4'
                            }`}
                            onClick={(e) => {
                                e.preventDefault();
                                sidebarExpanded
                                ? handleClick()
                                : setSidebarExpanded(true);
                            }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z" />
                                </svg>
                            {/* icon */}
                            <span>Dashboard</span>
                            </NavLink>

                            {/* Dropdown Menu */}
                            <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                    <NavLink
                                        to="/student/dashboard"
                                        className={({ isActive }) =>
                                        'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                        (isActive ? '!text-white' : '')
                                        }
                                    >
                                        {/* Calendar icon */}
                                        <svg className="w-5 h-5 mr-2 text-gray-400 group-hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                        Calendar
                                    </NavLink>
                                    </li>
                                </ul>
                            </div>
                        </>
                        )}
                    </SidebarLinkGroup>
                    {renderOfficerSidebarItem(role_id)}

                    {/* Attendance */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                            <>
                                <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                                    </svg>

                                {/* icon */}
                                <span>Attendance</span>
                                </NavLink>

                                {/* Dropdown Menu */}
                                <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                    <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                        <li>
                                            <NavLink
                                                to="/student/attendance"
                                                className={({ isActive }) =>
                                                'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                                (isActive ? '!text-white' : '')
                                                }
                                            >
                                                {/* Calendar icon */}
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
                                                </svg>
                                                My Logs
                                            </NavLink>
                                        </li>
                                        {role_id === 2 ? (
                                            <>
                                                <li>
                                                    <NavLink
                                                        to="/student/organization-attendance"
                                                        className={({ isActive }) =>
                                                        'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                                        (isActive ? '!text-white' : '')
                                                        }
                                                    >
                                                        {/* Calendar icon */}
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
                                                        </svg>
                                                        Organization Logs
                                                    </NavLink>
                                                </li>
                                            </>
                                        ) : ""}
                                        
                                    </ul>
                                </div>
                            </>
                        )}
                    </SidebarLinkGroup>

                    {/* Requests */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                            <>
                                <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5A3.375 3.375 0 0 0 6.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0 0 15 2.25h-1.5a2.251 2.251 0 0 0-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 0 0-9-9Z" />
                                    </svg>
                                {/* icon */}
                                <span>Requests</span>
                                </NavLink>

                                {/* Dropdown Menu */}
                                <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                        <NavLink
                                            to="/student/excuse-requests"
                                            className={({ isActive }) =>
                                            'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                            (isActive ? '!text-white' : '')
                                            }
                                        >
                                            {/* Calendar icon */}
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                              <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0 1 18 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3 1.5 1.5 3-3.75" />
                                            </svg>
                                            Excuse Requests
                                        </NavLink>
                                    </li>
                                </ul>
                                </div>
                            </>
                        )}
                    </SidebarLinkGroup>
                    
                </ul>
              </div>
            </nav>
          </div>
        </aside>
      )
    }

    if(role_id === 4){  
      return(
        <aside
            ref={sidebar}
            className={`absolute left-0 top-0 z-9999 flex h-screen w-72.5 flex-col overflow-y-hidden
                bg-gray-900/90 backdrop-blur-xl border-r border-white/10 shadow-xl
                duration-300 ease-linear dark:bg-gray-900/90
                lg:static lg:translate-x-0
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          {/* <!-- SIDEBAR HEADER --> */}
          <div className="flex flex-col items-start gap-2 px-6 py-6">
            <div className="flex flex-row justify-center items-center w-full">
            {/* Logo + Brand */}
            <div className="w-full flex justify-between items-center">
                <div className="flex items-center gap-3">
                <img
                    src={Logo}
                    alt="FRACS Logo"
                    className="h-14 w-auto drop-shadow-lg"
                />
                <span className="text-2xl font-bold text-white tracking-wide">
                    FRACS
                </span>
                </div>
            </div>

            {/* Collapse Button (mobile) */}
            <button
                ref={trigger}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-controls="sidebar"
                aria-expanded={sidebarOpen}
                className="ml-4 rounded-lg border border-white/20 p-1.5 shadow-sm lg:hidden text-white hover:bg-white/10 transition-colors"
            >
                <svg
                className="fill-current"
                width="20"
                height="18"
                viewBox="0 0 20 18"
                xmlns="http://www.w3.org/2000/svg"
                >
                <path d="M19 8.175H2.98748L9.36248 1.6875C9.69998 1.35 9.69998 0.825 9.36248 0.4875C9.02498 0.15 8.49998 0.15 8.16248 0.4875L0.399976 8.3625C0.0624756 8.7 0.0624756 9.225 0.399976 9.5625L8.16248 17.4375C8.31248 17.5875 8.53748 17.7 8.76248 17.7C8.98748 17.7 9.17498 17.625 9.36248 17.475C9.69998 17.1375 9.69998 16.6125 9.36248 16.275L3.02498 9.8625H19C19.45 9.8625 19.825 9.4875 19.825 9.0375C19.825 8.55 19.45 8.175 19 8.175Z" />
                </svg>
            </button>
            </div>
        </div>

          {/* <!-- SIDEBAR CONTENT --> */}
          <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
            <nav className="mt-5  px-4 lg:mt-9 lg:px-6">
              {/* Example Menu Group */}
              <div>
                <h3 className="mb-4 ml-4 text-xs font-semibold text-gray-400">
                  MENU
                </h3>

                <ul className="mb-6 flex flex-col gap-1.5">
                    {/* Dashboard */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                        <>
                            <NavLink
                            to="#"
                            className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600 dark:hover:bg-meta-4 ${
                                (pathname === '/' || pathname.includes('dashboard')) &&
                                'bg-graydark dark:bg-meta-4'
                            }`}
                            onClick={(e) => {
                                e.preventDefault();
                                sidebarExpanded
                                ? handleClick()
                                : setSidebarExpanded(true);
                            }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z" />
                              </svg>
                              {/* icon */}
                              <span>Dashboard</span>
                            </NavLink>

                            {/* Dropdown Menu */}
                            <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                    <NavLink
                                        to="/faculty/dashboard"
                                        className={({ isActive }) =>
                                        'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                        (isActive ? '!text-white' : '')
                                        }
                                    >
                                        {/* Calendar icon */}
                                        <svg className="w-5 h-5 mr-2 text-gray-400 group-hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                        Calendar
                                    </NavLink>
                                    </li>
                                </ul>
                            </div>
                        </>
                        )}
                    </SidebarLinkGroup>

                    {/* Events */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                            <>
                                <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672Zm-7.518-.267A8.25 8.25 0 1 1 20.25 10.5M8.288 14.212A5.25 5.25 0 1 1 17.25 10.5" />
                                    </svg>
                                  <span>Event Management</span>
                                </NavLink>

                                {/* Dropdown Menu */}
                                <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                      <NavLink
                                          to="/faculty/events"
                                          className={({ isActive }) =>
                                          'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                          (isActive ? '!text-white' : '')
                                          }
                                      >
                                          {/* Events icon */}
                                          <svg className="w-5 h-5 mr-2 text-gray-400 group-hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                                          Events
                                      </NavLink>
                                    </li>
                                   
                                </ul>
                                </div>
                            </>
                        )}
                    </SidebarLinkGroup>

                    {/* User Management */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                            <>
                                <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672 13.684 16.6m0 0-2.51 2.225.569-9.47 5.227 7.917-3.286-.672Zm-7.518-.267A8.25 8.25 0 1 1 20.25 10.5M8.288 14.212A5.25 5.25 0 1 1 17.25 10.5" />
                                    </svg>
                                  <span>User Management</span>
                                </NavLink>

                                {/* Dropdown Menu */}
                                <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                        <NavLink
                                            to="/faculty/users"
                                            className={({ isActive }) =>
                                            'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                            (isActive ? '!text-white' : '')
                                            }
                                        >
                                            {/* Users icon */}
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
                                            </svg>
                                            Users
                                        </NavLink>
                                    </li>
                                    <li>
                                        <NavLink
                                            to="/faculty/roles"
                                            className={({ isActive }) =>
                                            'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                            (isActive ? '!text-white' : '')
                                            }
                                        >
                                            {/* Person icon */}
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                              <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                            </svg>
                                            Roles
                                        </NavLink>
                                    </li>
                                </ul>
                                </div>
                            </>
                        )}
                    </SidebarLinkGroup>
                    {/* Attendance */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                            <>
                                <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
                                    </svg>

                                {/* icon */}
                                  <span>Attendance</span>
                                </NavLink>

                                {/* Dropdown Menu */}
                                <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                    <li>
                                        <NavLink
                                            to="/faculty/attendance"
                                            className={({ isActive }) =>
                                            'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                            (isActive ? '!text-white' : '')
                                            }
                                        >
                                            {/* Calendar icon */}
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
                                            </svg>
                                            Log
                                        </NavLink>
                                    </li>
                                </ul>
                                </div>
                            </>
                        )}
                    </SidebarLinkGroup>

                    {/* Requests */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                            <>
                                <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5A3.375 3.375 0 0 0 6.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0 0 15 2.25h-1.5a2.251 2.251 0 0 0-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 0 0-9-9Z" />
                                    </svg>
                                {/* icon */}
                                <span>Requests</span>
                                </NavLink>

                                {/* Dropdown Menu */}
                                <div className={`${!open && 'hidden'} translate transform overflow-hidden`}>
                                  <ul className="mt-4 mb-5.5 flex flex-col gap-2.5 pl-6">
                                      <li>
                                          <NavLink
                                              to="/faculty/excuse-request"
                                              className={({ isActive }) =>
                                              'group relative flex items-center gap-2.5 rounded-md px-4 font-medium text-gray-400 duration-300 ease-in-out hover:text-white ' +
                                              (isActive ? '!text-white' : '')
                                              }
                                          >
                                              {/* Calendar icon */}
                                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0 1 18 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3 1.5 1.5 3-3.75" />
                                              </svg>
                                              Excuse Requests
                                          </NavLink>
                                      </li>
                                  </ul>
                                </div>
                            </>
                        )}
                    </SidebarLinkGroup>

                    {/* Requests */}
                    <SidebarLinkGroup
                        activeCondition={
                        pathname === '/' || pathname.includes('dashboard')
                        }
                    >
                        {(handleClick, open) => (
                            <>
                                <NavLink
                                to="#"
                                className={`group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium text-amber-50 duration-300 ease-in-out hover:bg-gray-600  dark:hover:bg-meta-4 ${
                                    (pathname === '/' || pathname.includes('dashboard')) &&
                                    'bg-graydark dark:bg-meta-4'
                                }`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    sidebarExpanded
                                    ? handleClick()
                                    : setSidebarExpanded(true);
                                }}
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
                                  </svg>
                                <span>Organization</span>
                                </NavLink>
                            </>
                        )}
                    </SidebarLinkGroup>
                </ul>
              </div>
            </nav>
          </div>
        </aside>
      )
    }
  }

  return (
    renderSidebar(role_id)
  )
};

export default Sidebar;
