Pod::Spec.new do |s|
  s.name           = 'SystemBars'
  s.version        = '1.0.0'
  s.summary        = 'Tells the lecture player when the iPhone is turned on its side or held upright.'
  s.author         = 'Vibha Psychology'
  s.homepage       = 'https://vibhapsychology.com'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
