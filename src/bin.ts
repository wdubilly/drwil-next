#!/usr/bin/env node
import { lancer } from "./cli.js";

const sortie = await lancer(process.argv.slice(2), { racine: process.cwd(), env: process.env });
process.stdout.write(sortie.stdout);
process.stderr.write(sortie.stderr);
process.exitCode = sortie.code;
