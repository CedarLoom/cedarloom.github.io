// domutils with isTag (see package.json at the root). The import below reaches the real package only while this one has
// no `exports` and a version other than the real one's: npm and Node.js would otherwise take this package for it.
export * from 'domutils';
export {isTag} from 'domhandler';
