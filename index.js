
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

		invItems = event.first ? event.items : invItems.concat(event.items)

		if (!event.more)
			for (const item of invItems)
				if (item.slot < 40) continue
				else if (WormId.includes(item.id) && item.amount >= AmountToStartDeleteAt) {
					mod.toServer('C_DEL_ITEM', 2, { gameId: myGameId, slot: (item.slot - 40), amount: AmountToDelete })
					break
				}
	});
}
