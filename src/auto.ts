// Script-tag build: <script src="https://cdn.jsdelivr.net/npm/padiway" data-lang="id"></script>
import { Padiway, init, optionsFromScript } from './index';

window.Padiway = Padiway;
const opts = optionsFromScript(document.currentScript);
if (opts) init(opts);
