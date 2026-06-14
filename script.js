const qs = selector => document.querySelector(selector)
const qsa = selector => Array.from(document.querySelectorAll(selector))

const screens = {
  signup: qs('#signupScreen'),
  transition: qs('#transitionScreen'),
  login: qs('#loginScreen'),
  config: qs('#configScreen'),
  configuring: qs('#configuringScreen'),
  connect: qs('#connectScreen')
}

const phaseChip = qs('#phaseChip')
const clockText = qs('#clockText')
const transitionEyebrow = qs('#transitionEyebrow')
const transitionTitle = qs('#transitionTitle')
const transitionMessage = qs('#transitionMessage')
const transitionStatusText = qs('#transitionStatusText')

const signupForm = qs('#signupForm')
const signupName = qs('#signupName')
const signupEmail = qs('#signupEmail')
const signupPassword = qs('#signupPassword')
const signupFeedback = qs('#signupFeedback')

const loginForm = qs('#loginForm')
const loginEmail = qs('#loginEmail')
const loginPassword = qs('#loginPassword')
const loginFeedback = qs('#loginFeedback')

const carrierButtons = qsa('.carrier-btn')
const configIp = qs('#configIp')
const configPort = qs('#configPort')
const configVpn = qs('#configVpn')
const configVps = qs('#configVps')
const configApn = qs('#configApn')
const configDns = qs('#configDns')
const configFailover = qs('#configFailover')
const configQos = qs('#configQos')
const configSecurity = qs('#configSecurity')
const profileSummary = qs('#profileSummary')
const carrierSummary = qs('#carrierSummary')
const networkSummary = qs('#networkSummary')
const securitySummary = qs('#securitySummary')
const profileBadge = qs('#profileBadge')
const securityBadge = qs('#securityBadge')
const startConfigBtn = qs('#startConfigBtn')
const skipConfigBtn = qs('#skipConfigBtn')
const configLog = qs('#configLog')
const configFill = qs('#configFill')

const connectBtn = qs('#connectBtn')
const stopBtn = qs('#stopBtn')
const connectionState = qs('#connectionState')
const connectionHint = qs('#connectionHint')
const sessionName = qs('#sessionName')
const sessionCarrier = qs('#sessionCarrier')
const sessionRoute = qs('#sessionRoute')
const sessionPolicy = qs('#sessionPolicy')
const sessionMode = qs('#sessionMode')
const qualityBadge = qs('#qualityBadge')
const telemetrySecurity = qs('#telemetrySecurity')
const telemetryFailover = qs('#telemetryFailover')
const telemetryApn = qs('#telemetryApn')
const progressBar = qs('#progressBar')
const barFill = qs('#barFill')
const dlVal = qs('#dlVal')
const ulVal = qs('#ulVal')
const pingVal = qs('#pingVal')
const signalVal = qs('#signalVal')
const dlBar = qs('#dlBar')
const ulBar = qs('#ulBar')

const stepMap = {
  cadastro: qs('#stepCadastro'),
  login: qs('#stepLogin'),
  config: qs('#stepConfig'),
  conexao: qs('#stepConexao')
}

const state = {
  user: {
    name: '',
    email: '',
    password: ''
  },
  carrier: 'Vivo',
  ip: '10.0.0.21',
  port: '443',
  vpn: 'WireGuard',
  vps: 'Sao Paulo Edge',
  apn: 'Auto Provision',
  dns: 'Anycast Seguro',
  failover: 'Automatico',
  qos: 'Balanceado',
  security: 'Padrao Corporativo',
  profile: 'Auto Balance',
  transitionTimer: null,
  transitionInterval: null,
  configTimer: null,
  configInterval: null,
  connectInterval: null,
  isConnecting: false
}

function updateClock() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  clockText.textContent = `${hh}:${mm}`
}

function setPhase(label, activeKey) {
  phaseChip.textContent = label
  Object.entries(stepMap).forEach(([key, element]) => {
    element.classList.toggle('active', key === activeKey)
  })
}

function showScreen(key) {
  Object.entries(screens).forEach(([screenKey, element]) => {
    element.classList.toggle('active-screen', screenKey === key)
  })
}

function setFeedback(element, message, type = '') {
  element.textContent = message
  element.className = 'helper-text'
  if (type) element.classList.add(type)
}

function isValidEmail(value) {
  return /\S+@\S+\.\S+/.test(value)
}

function deriveProfile() {
  if (state.carrier === 'Sem operadora') return 'Modo Satelite Direto'
  if (state.security === 'Blindagem Maxima') return 'Shield Ultra'
  if (state.qos === 'Baixa Latencia' && state.dns === 'Baixa Latencia') return 'Latency Pro'
  if (state.vpn === 'WireGuard' && state.port === '443') return 'Turbo Seguro'
  if (state.vps === 'Frankfurt Cloud') return 'Global Route'
  return 'Auto Balance'
}

function syncConfigState() {
  state.ip = configIp.value
  state.port = configPort.value
  state.vpn = configVpn.value
  state.vps = configVps.value
  state.apn = configApn.value
  state.dns = configDns.value
  state.failover = configFailover.value
  state.qos = configQos.value
  state.security = configSecurity.value
  state.profile = deriveProfile()
  profileSummary.textContent = state.profile
  carrierSummary.textContent = state.carrier
  networkSummary.textContent = `${state.dns} • ${state.failover}`
  securitySummary.textContent = state.security
  profileBadge.textContent = state.profile
  securityBadge.textContent = state.security
  sessionName.textContent = state.user.name || 'Operador'
  sessionCarrier.textContent = state.carrier
  sessionRoute.textContent = `IP ${state.ip} • Porta ${state.port}`
  sessionPolicy.textContent = `${state.dns} • ${state.qos}`
  telemetrySecurity.textContent = state.security
  telemetryFailover.textContent = state.failover
  telemetryApn.textContent = state.apn
}

function startSmoothTransition(config) {
  clearTimeout(state.transitionTimer)
  clearInterval(state.transitionInterval)

  transitionEyebrow.textContent = config.eyebrow
  transitionTitle.textContent = config.title
  transitionMessage.textContent = config.message
  showScreen('transition')

  const statusLines = config.statusLines || [
    'Validando ambiente',
    'Sincronizando credenciais',
    'Abrindo a proxima etapa'
  ]
  let statusIndex = 0
  transitionStatusText.textContent = statusLines[statusIndex]

  state.transitionInterval = window.setInterval(() => {
    statusIndex = (statusIndex + 1) % statusLines.length
    transitionStatusText.textContent = statusLines[statusIndex]
  }, 320)

  state.transitionTimer = window.setTimeout(() => {
    clearInterval(state.transitionInterval)
    config.onComplete()
  }, 1100)
}

function startConfigSimulation() {
  clearInterval(state.configInterval)
  clearTimeout(state.configTimer)
  configLog.innerHTML = ''
  configFill.style.width = '0%'
  setPhase('Configurando', 'config')
  showScreen('configuring')

  const steps = [
    `Selecionando rota para ${state.carrier}.`,
    `Reservando IP privado ${state.ip}.`,
    `Definindo porta principal ${state.port}.`,
    `Subindo tunel VPN com ${state.vpn}.`,
    `Ancorando VPS ${state.vps}.`,
    `Aplicando APN ${state.apn}.`,
    `Sincronizando DNS ${state.dns}.`,
    `Ativando failover ${state.failover}.`,
    `Ajustando QoS para ${state.qos}.`,
    `Aplicando politica ${state.security}.`,
    `Aplicando perfil ${state.profile}.`,
    'Testando latencia e estabilidade da sessao.',
    'Configuracao concluida com sucesso.'
  ]

  let index = 0
  state.configInterval = window.setInterval(() => {
    const row = document.createElement('div')
    row.className = 'log-item'
    row.textContent = steps[index]
    configLog.appendChild(row)
    configLog.scrollTop = configLog.scrollHeight
    configFill.style.width = `${((index + 1) / steps.length) * 100}%`
    index += 1

    if (index === steps.length) {
      clearInterval(state.configInterval)
      state.configTimer = window.setTimeout(() => {
        openConnectScreen('Configuracao aplicada com sucesso')
      }, 900)
    }
  }, 850)
}

function openConnectScreen(hintText) {
  syncConfigState()
  setPhase('Conexao', 'conexao')
  showScreen('connect')
  screens.connect.classList.remove('live')
  connectionState.textContent = 'Pronto para conectar'
  connectionHint.textContent = hintText
  sessionMode.textContent = 'Aguardando'
  qualityBadge.textContent = 'Qualidade: Inicial'
}

function resetConnectionMetrics() {
  barFill.style.width = '0%'
  progressBar.setAttribute('aria-valuenow', '0')
  dlVal.textContent = '0'
  ulVal.textContent = '0'
  pingVal.textContent = '0'
  signalVal.textContent = '0'
  dlBar.style.width = '0%'
  ulBar.style.width = '0%'
  qualityBadge.textContent = 'Qualidade: Inicial'
}

function startEndlessConnection() {
  if (state.isConnecting) return

  state.isConnecting = true
  screens.connect.classList.add('live')
  sessionMode.textContent = 'Em carga continua'
  connectionState.textContent = 'Sessao estabilizada'
  connectionHint.textContent = `${state.carrier} • ${state.vpn} • ${state.vps} • ${state.security}`
  connectBtn.textContent = 'Conectado'

  const start = Date.now()
  state.connectInterval = window.setInterval(() => {
    const elapsed = Date.now() - start
    const pct = Math.floor((elapsed % 9000) / 90)
    const phase = elapsed / 1000
    const download = Math.round(90 + (Math.sin(phase * 0.7) + 1) * 120)
    const upload = Math.round(25 + (Math.sin(phase * 0.5 + 1) + 1) * 35)
    const ping = Math.max(8, Math.round(28 - (Math.sin(phase * 0.6) + 1) * 7))
    const signal = Math.round(62 + (Math.sin(phase * 0.8) + 1) * 18)

    barFill.style.width = `${pct}%`
    progressBar.setAttribute('aria-valuenow', String(pct))
    dlVal.textContent = String(download)
    ulVal.textContent = String(upload)
    pingVal.textContent = String(ping)
    signalVal.textContent = String(signal)
    dlBar.style.width = `${Math.min(100, (download / 330) * 100)}%`
    ulBar.style.width = `${Math.min(100, (upload / 95) * 100)}%`

    if (signal > 88 && ping < 13) qualityBadge.textContent = 'Qualidade: Excelente'
    else if (signal > 76) qualityBadge.textContent = 'Qualidade: Otima'
    else qualityBadge.textContent = 'Qualidade: Boa'
  }, 900)
}

function stopConnection() {
  if (state.connectInterval) {
    clearInterval(state.connectInterval)
    state.connectInterval = null
  }
  state.isConnecting = false
  screens.connect.classList.remove('live')
  connectBtn.textContent = 'Conectar'
  sessionMode.textContent = 'Interrompido'
  connectionState.textContent = 'Conexao pausada'
  connectionHint.textContent = 'Toque em conectar para retomar o monitoramento com seguranca'
  resetConnectionMetrics()
}

carrierButtons.forEach(button => {
  button.addEventListener('click', () => {
    carrierButtons.forEach(item => item.classList.remove('active'))
    button.classList.add('active')
    state.carrier = button.dataset.carrier || 'Vivo'
    syncConfigState()
  })
})

;[configIp, configPort, configVpn, configVps, configApn, configDns, configFailover, configQos, configSecurity].forEach(element => {
  element.addEventListener('change', syncConfigState)
})

signupForm.addEventListener('submit', event => {
  event.preventDefault()
  const name = signupName.value.trim()
  const email = signupEmail.value.trim()
  const password = signupPassword.value.trim()

  if (!name || !email || !password) {
    setFeedback(signupFeedback, 'Preencha nome, e-mail e senha para continuar.', 'error')
    return
  }

  if (!isValidEmail(email)) {
    setFeedback(signupFeedback, 'Digite um e-mail valido.', 'error')
    return
  }

  if (password.length < 6) {
    setFeedback(signupFeedback, 'Use uma senha com pelo menos 6 caracteres.', 'error')
    return
  }

  state.user = { name, email, password }
  loginEmail.value = email
  loginPassword.value = password
  setFeedback(signupFeedback, 'Cadastro salvo. Aguarde a tela de login.', 'success')
  setPhase('Cadastro', 'cadastro')

  startSmoothTransition({
    eyebrow: 'Cadastro concluido',
    title: 'Preparando acesso',
    message: 'Seus dados foram registrados com sucesso e o ambiente esta sendo liberado.',
    statusLines: ['Protegendo credenciais', 'Validando identidade', 'Liberando autenticacao'],
    onComplete: () => {
      setPhase('Login', 'login')
      showScreen('login')
    }
  })
})

loginForm.addEventListener('submit', event => {
  event.preventDefault()
  const email = loginEmail.value.trim()
  const password = loginPassword.value.trim()

  if (!email || !password) {
    setFeedback(loginFeedback, 'Informe o e-mail e a senha para entrar.', 'error')
    return
  }

  if (!isValidEmail(email)) {
    setFeedback(loginFeedback, 'Digite um e-mail valido.', 'error')
    return
  }

  if (state.user.email && (email !== state.user.email || password !== state.user.password)) {
    setFeedback(loginFeedback, 'Use os mesmos dados cadastrados para continuar.', 'error')
    return
  }

  setFeedback(loginFeedback, 'Login confirmado. Aguarde a tela de configuracao.', 'success')

  startSmoothTransition({
    eyebrow: 'Login validado',
    title: 'Abrindo ambiente',
    message: 'A sessao foi validada e os parametros avancados de conectividade estao sendo carregados.',
    statusLines: ['Sincronizando sessao', 'Carregando politicas', 'Montando painel profissional'],
    onComplete: () => {
      syncConfigState()
      setPhase('Configuracao', 'config')
      showScreen('config')
    }
  })
})

startConfigBtn.addEventListener('click', () => {
  syncConfigState()
  startConfigSimulation()
})

skipConfigBtn.addEventListener('click', () => {
  syncConfigState()
  openConnectScreen('Modo rapido ativado sem configuracao detalhada')
})

connectBtn.addEventListener('click', () => {
  if (!state.isConnecting) startEndlessConnection()
})

stopBtn.addEventListener('click', stopConnection)

updateClock()
window.setInterval(updateClock, 30000)
syncConfigState()
setPhase('Cadastro', 'cadastro')
showScreen('signup')
resetConnectionMetrics()
