#!/usr/bin/env node
import { lancer } from "./cli.js";

const sortie = lancer(process.argv.slice(2));
process.stdout.write(sortie.stdout);
process.stderr.write(sortie.stderr);
process.exitCode = sortie.code;
