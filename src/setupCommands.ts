import { basename, join, dirname } from 'path';
import { existsSync } from "fs";
import { ChildProcessWithoutNullStreams, spawn } from 'child_process';
import * as vscode from 'vscode';
import { getInterpreterFromSetting } from './common/settings';
import { getInterpreterDetails } from './common/python';

let runningSketch: ChildProcessWithoutNullStreams | undefined;
const contextKey = 'mewnala.sketch.running';

export function setupCommands(context: vscode.ExtensionContext) {
	const openSketch = vscode.commands.registerCommand('mewnala.sketch.open', async (folder: string, isReadOnly: boolean) => {
		if (!folder) {
			vscode.window.showErrorMessage("No sketch folder provided.");
			return;
		}
		if (isReadOnly) {
			const path = join(context.globalStorageUri.fsPath, `mewnala-sketch-${new Date().getTime()}`, basename(folder));
			try {
				await vscode.workspace.fs.copy(vscode.Uri.file(folder), vscode.Uri.file(path), { overwrite: true });
				folder = path;
			} catch (error) {
				vscode.window.showErrorMessage(`Could not open read-only sketch: ${error instanceof Error ? error.message : error}`);
				console.error(error);
				return;
			}
		}

		const newWindow = vscode.workspace
			.getConfiguration('python')
			.get<boolean>('newWindow');
		
		// if (newWindow === true) {
			await vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.file(folder), true);
		// } else {
		// 	vscode.workspace.updateWorkspaceFolders(
		// 		vscode.workspace.workspaceFolders ? vscode.workspace.workspaceFolders.length : 0,
		// 		null,
		// 		{ uri: vscode.Uri.file(folder) }
		// 	);
		// }

	});

	const newSketch = vscode.commands.registerCommand('mewnala.sketch.new', async () => {
		const lastSketchNumberReset = context.globalState.get<number>('lastSketchNumberReset', 0);
		const now = Date.now();
		// Reset the sketch number if it has been more than 24 hours since the last reset
		if (now - lastSketchNumberReset > 24 * 60 * 60 * 1000) {
			context.globalState.update('sketchNumber', 0);
			context.globalState.update('lastSketchNumberReset', now);
		}
		
		const sketchNumber = context.globalState.get<number>('sketchNumber', 0);
		
		const sketchName = await vscode.window.showInputBox({
			prompt: "Enter the name of the new sketch",
			placeHolder: "Sketch name",
			value: `sketch_${new Date().toISOString().slice(2, 10).replace(/-/g, '')}${numberToAlpha(sketchNumber)}`,
			validateInput: (value) => {
				if (!value || value.trim() === "") {
					return "Sketch name cannot be empty.";
				}
				return null;
			}
		});
		if (!sketchName) {
			vscode.window.showErrorMessage("No sketch name provided.");
			return;
		}
		const folder = await vscode.window.showOpenDialog({
			canSelectFiles: false,
			canSelectFolders: true,
			canSelectMany: false,
			title: "Select a folder to create a new sketch in",
			defaultUri: vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0]
				? vscode.Uri.joinPath(vscode.workspace.workspaceFolders[0].uri, '..')
				: undefined,
		});
		if (!folder || folder.length === 0) {
			return;
		}
		const sketchPath = vscode.Uri.joinPath(folder[0], sketchName);
		try {
      // create folder for sketch and copy over the template files
      await copyTemplate(sketchPath.path);

      // open the sketch in a new window
			await vscode.commands.executeCommand('mewnala.sketch.open', sketchPath.fsPath);
			vscode.window.showInformationMessage(`New sketch created: ${sketchName}`);

			context.globalState.update('sketchNumber', sketchNumber + 1);
		} catch (error) {
			vscode.window.showErrorMessage(`Could not create sketch: ${error instanceof Error ? error.message : error}`);
			console.error(error);
		}
		
	});

	// TODO: Add command to select Processing version and set the setting

	context.subscriptions.push(openSketch, newSketch);
}


/* 
 * copies over the new project template directory to the given destination folder
 *
 * from Sam Lavigne's p5.vscode extension.
 */
async function copyTemplate(dest: string) {
  const paths: string[] = [
		".python-version",
    "pyproject.toml",
    "sketch.py",
		".vscode",
		".vscode/tasks.json"
  ];

  const baseSrc = vscode.Uri.joinPath(vscode.Uri.file(__dirname), "../template");

  const baseDest = vscode.Uri.file(dest);
  vscode.workspace.fs.createDirectory(baseDest);

  // copy over all the files
  for (const p of paths) {
    const src = vscode.Uri.joinPath(baseSrc, p);
    const dest = vscode.Uri.joinPath(baseDest, p);

    if (existsSync(dest.path)) {
      continue;
    }

    try {
      await vscode.workspace.fs.copy(src, dest, { overwrite: false });
    } catch (e) {
      console.error(e);
    }
  }
}


// Helper function to convert a number to alphabetical (e.g., 0 = a, 1 = b, ..., 25 = z, 26 = aa, etc.)
function numberToAlpha(n: number): string {
	let s = '';
	n++;
	while (n > 0) {
		n--; // Adjust for 0-indexing
		s = String.fromCharCode(97 + (n % 26)) + s;
		n = Math.floor(n / 26);
	}
	return s;
}