"use client";

import dynamic from "next/dynamic";

export const GitSandbox = dynamic(() => import("./GitSandbox").then((module) => module.GitSandbox));
