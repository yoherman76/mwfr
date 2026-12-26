export const perksSource = 'https://www.windowscentral.com/call-duty-modern-warfare-complete-perks-list';
export const perkBalanceSource = 'https://blog.activision.com/uk/en/call-of-duty/2020-02/Modern-Warfare-Perks-in-Season-Two-How-to-Take-Advantage-of-the-Balance-Changes.html';
export const fieldUpgradesSource = 'https://blog.activision.com/call-of-duty/2019-10/The-Basics-of-Call-of-Duty-Modern-Warfare-Field-Upgrades';

export const perkGroups = [
  {
    slot: 1,
    initial: 'E.O.D.',
    entries: [
      { name: 'Double Time', description: 'Duplica la duración del esprint táctico y aumenta la velocidad al moverte agachado un 30 %.' },
      { name: 'E.O.D.', description: 'Reduce el daño que recibes del fuego y de los explosivos ajenos a las rachas de bajas.' },
      { name: 'Scavenger', description: 'Recoge munición de los jugadores abatidos.' },
      { name: 'Cold-Blooded', description: 'Evita que te detecten los sistemas de puntería controlados por IA y las miras térmicas. Tampoco activas High Alert.' },
      { name: 'Kill Chain', description: 'Las bajas de las rachas que has conseguido en tu vida actual cuentan para desbloquear otras rachas.' },
      { name: 'Quick Fix', description: 'Abatir a un jugador inicia de inmediato la regeneración de salud. Capturar o defender objetivos acelera la recuperación.' }
    ]
  },
  {
    slot: 2,
    initial: 'High Alert',
    entries: [
      { name: 'Restock', description: 'Repone tu equipo letal y táctico durante la partida, normalmente tras 25 segundos.' },
      { name: 'Hardline', description: 'Necesitas una baja menos para conseguir cada racha de bajas.' },
      { name: 'Overkill', description: 'Permite llevar dos armas principales en la misma clase.' },
      { name: 'High Alert', description: 'Los bordes de la pantalla parpadean cuando un rival fuera de tu campo de visión te ve.' },
      { name: 'Ghost', description: 'Te oculta de los UAV, los drones radar y los sensores de latidos.' },
      { name: 'Pointman', description: 'Convierte las rachas de bajas en rachas de puntos. Las acciones que dan puntuación también ayudan a conseguirlas.' }
    ]
  },
  {
    slot: 3,
    initial: 'Tracker',
    entries: [
      { name: 'Tune Up', description: 'Reduce un 40 % el tiempo de recarga de las mejoras de campo.' },
      { name: 'Amped', description: 'Acelera el cambio entre armas compatibles, el uso de la mayoría del equipo y la recarga de lanzadores.' },
      { name: 'Shrapnel', description: 'Reapareces con una pieza adicional de equipo letal. El daño explosivo retrasa la regeneración de salud del rival.' },
      { name: 'Battle Hardened', description: 'Atenúa los efectos de las cegadoras, las aturdidoras, el PEM y el gas. También impide que te detecten las granadas de visión.' },
      { name: 'Engineer', alias: 'Spotter', description: 'Revela equipo, mejoras de campo y rachas enemigas a través de paredes. Puedes marcarlos para tu equipo y piratear ciertos dispositivos.' },
      { name: 'Tracker', description: 'Muestra las huellas y los marcadores de muerte de los rivales. Oculta los marcadores de los enemigos que abates.' }
    ]
  }
].map(group => ({
  ...group,
  entries: group.entries.map((entry, icon) => ({ ...entry, slot: group.slot, icon }))
}));

export const fieldUpgrades = [
  { name: 'Caja de munición', alias: 'Munitions Box', image: 'munitions-box', recharge: 'Media', description: 'Despliega una caja que repone munición y equipo para ti y tus compañeros. Puede explotar si recibe disparos.' },
  { name: 'Dron de reconocimiento', alias: 'Recon Drone', image: 'recon-drone', recharge: 'Lenta', description: 'Pilota un dron a distancia para marcar a los enemigos y revelar su posición a tu equipo.' },
  { name: 'Silencio mortal', alias: 'Dead Silence', image: 'dead-silence', recharge: 'Rápida', description: 'Silencia temporalmente tus pasos y te permite moverte un poco más rápido. Las bajas con armas, cuerpo a cuerpo o con cuchillo arrojadizo reinician la duración.' },
  { name: 'Munición de alta potencia', alias: 'Stopping Power Rounds', image: 'stopping-power', recharge: 'Lenta', description: 'Recarga el arma que llevas en la mano con munición que inflige más daño.' },
  { name: 'Sistema Trophy', alias: 'Trophy System', image: 'trophy-system', recharge: 'Rápida', description: 'Despliega un sistema defensivo que destruye hasta tres piezas de equipo o proyectiles cercanos.' },
  { name: 'Cobertura desplegable', alias: 'Deployable Cover', image: 'deployable-cover', recharge: 'Rápida', description: 'Coloca una barrera balística portátil que proporciona cobertura al instante.' },
  { name: 'Dron PEM', alias: 'EMP Drone', image: 'emp-drone', recharge: 'Media', description: 'Envía un avión teledirigido para detonar un pulso electromagnético que desactiva los dispositivos electrónicos en la zona elegida.' },
  { name: 'Entrega de armas', alias: 'Weapon Drop', image: 'weapon-drop', recharge: 'Media', description: 'Solicita una caja con armas o accesorios para tu equipo en tu posición.' },
  { name: 'Inserción táctica', alias: 'Tactical Insertion', image: 'tactical-insertion', recharge: 'Rápida', description: 'Marca un lugar como tu próximo punto de reaparición. Carece de efecto en los modos de una sola vida.' }
];
