function InstructionView(instruction_id) {
	const instruction = document.getElementById(instruction_id);
	const button_instruction = document.getElementById(`button_${instruction_id}`)
	
	if (instruction.classList.contains('no_view')) {
		instruction.classList.remove('no_view');
		button_instruction.innerHTML = '<strong>скрыть</strong>';
		
	} else {
		instruction.classList.add('no_view');
		button_instruction.innerHTML = '<strong>показать</strong>';
	}
}


function ScrollInstructionView(instruction_id) {
	const instruction = document.getElementById(instruction_id);
	const button_instruction = document.getElementById(`button_${instruction_id}`);
	
	if (instruction.classList.contains('no_view')) {
		instruction.classList.remove('no_view');
		button_instruction.innerHTML = '<strong>скрыть</strong>';
	}
	
	instruction.scrollIntoView({ behavior: 'smooth', block: 'start' });
}