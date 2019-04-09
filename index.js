
const AmountToDelete = 200			// The amount that you want to delete it.
const AmountToStartDeleteAt = 250	// The amount that you want the delete to begin at.

const WormId = [206005, 206006, 206007, 206008, 206009]	// Worms ids.

module.exports = function WormDeleter(mod) {
	const { command } = mod.require; 

	let enabled = true,
		myGameId = 0n,
		invItems;

	command.add('wd', {
		$none() {
			enabled = !enabled;
			command.message(`Worm-Deleter is now: ${enabled ? "enabled" : "disabled"}.`);
		}
	});

	mod.hook('S_LOGIN', 12, (event) => {
		myGameId = event.gameId;
	})

	mod.hook('S_INVEN', mod.majorPatchVersion >= 80 ? 18 : 17, (event) => {
		if (!enabled) return;

		invItems = event.first ? event.items : invItems.concat(event.items) 	// Here check for the inventory packets, usually when there is a character has above 50 inventory slots, then the server has to send the data sperated into 2 packets
																				// This check sees if event.first (is it the first packet?) is true then assigns the items array to the variable invItems, then if not event.first, it doesn't assign(over-write), but add the items into the existing ones by concat, where concat merges 2 arrays into one.
		if (!event.more)	// Server sends event.more true only if there is a 2nd inventory packets incoming, due to the large amount of items where this is a 1 more packet, this check to wait if there is more, if no more, then we begin.
			for (const item of invItems) // a little bit 
				if (item.slot < 40) continue // We skip equipment
				else if (WormId.includes(item.id) // Since the WormId is a array, then you can't just compare it with another value (you can't do 1 === array), therefore you have to run one of the prototypes functions like .includes or .indexOf to check if the value exist or not.
						&& // If the first became true, then check for 2nd while at it.
						item.amount >= AmountToStartDeleteAt)	// This check for the amount, if the first item.id matched one of the worms ids, then now we check the same item's amount by item.amount is it equal or above (>=) the amount we want the delete to start at? if yes, then proceed.
						{
							mod.toServer('C_DEL_ITEM', 2, { gameId: myGameId, slot: (item.slot - 40), amount: AmountToDelete })
							break // We got what we want, now we break the for...of loop so it doesn't proceed anymore.
						}
	});
}
